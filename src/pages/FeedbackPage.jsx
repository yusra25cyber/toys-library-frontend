import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { toast } from 'sonner';
import { getErrorMessage, cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, ThumbsUp, Eye, EyeOff, Trash2, Send, ArrowLeft } from 'lucide-react';

function FeedbackPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { document.title = 'Feedback | Toy Library'; loadFeedback(); }, []);

  const loadFeedback = async () => {
    try {
      const res = await API.get('/feedback');
      setFeedback(res.data.feedback);
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to load feedback')); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      await API.post('/feedback', { message: message.trim() });
      setMessage('');
      toast.success('Feedback submitted!');
      loadFeedback();
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to submit feedback')); }
    finally { setSubmitting(false); }
  };

  const handleLike = async (id) => {
    try {
      const res = await API.post(`/feedback/${id}/like`);
      setFeedback((prev) => prev.map((f) =>
        f._id === id ? { ...f, liked: res.data.liked, likeCount: res.data.likeCount } : f
      ));
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to toggle like')); }
  };

  const handleToggleVisibility = async (id) => {
    try {
      const res = await API.patch(`/feedback/${id}/visibility`);
      setFeedback((prev) => prev.map((f) =>
        f._id === id ? { ...f, isVisible: res.data.feedback.isVisible } : f
      ));
      toast.success('Visibility toggled');
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to toggle visibility')); }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/feedback/${id}`);
      setFeedback((prev) => prev.filter((f) => f._id !== id));
      toast.success('Feedback deleted');
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to delete feedback')); }
  };

  const isLiked = (item) => item.likes?.some((id) => id === user?._id) || item.liked;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer mb-2">
        <ArrowLeft size={14} /> Back
      </button>
      <PageHeader title="Feedback" description="Share your thoughts and suggestions" />

      <Card className="p-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-sm font-medium text-text-heading">Submit Feedback</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What's on your mind?"
            rows={3}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all placeholder:text-text-muted resize-none"
            maxLength={500}
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-text-muted">{message.length}/500</span>
            <Button type="submit" disabled={submitting || !message.trim()} loading={submitting}>
              <Send size={16} /> Submit
            </Button>
          </div>
        </form>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : feedback.length === 0 ? (
        <Card className="p-12">
          <EmptyState icon={MessageSquare} title="No feedback yet" message="Feedback helps improve the toy library experience. Share your thoughts and suggestions with the team." />
        </Card>
      ) : (
        <div className="space-y-3">
          {feedback.map((item) => (
            <Card key={item._id} className="p-5">
              <div className="flex items-start gap-3">
                <Avatar name={item.user?.name} seed={item.user?._id} size="md" shape="circle" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {item.user && (
                      <span className="text-sm font-medium text-text-heading">
                        {item.user.name}
                        <span className="text-xs text-text-muted ml-1.5 lowercase">({item.user.role})</span>
                      </span>
                    )}
                    <span className="text-xs text-text-muted">
                      {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-text-body">{item.message}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={() => handleLike(item._id)}
                      className={cn(
                        'flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-colors cursor-pointer',
                        isLiked(item)
                          ? 'bg-primary-light text-primary font-medium'
                          : 'text-text-muted hover:bg-page'
                      )}
                    >
                      <ThumbsUp size={14} /> {item.likeCount || 0}
                    </button>
                    {user?.role === 'admin' && (
                      <>
                        <button onClick={() => handleToggleVisibility(item._id)} className="flex items-center gap-1 text-xs text-text-muted hover:bg-page px-2 py-1 rounded-md transition-colors cursor-pointer" title={item.isVisible ? 'Hide' : 'Show'}>
                          {item.isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button onClick={() => handleDelete(item._id)} className="flex items-center gap-1 text-xs text-text-muted hover:text-danger hover:bg-danger-light px-2 py-1 rounded-md transition-colors cursor-pointer">
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default FeedbackPage;
