import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchClasses, fetchAllMemories, deleteMemory, toggleMemoryLike } from '../services/api';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Camera, Trash2, ThumbsUp, ArrowLeft, Search } from 'lucide-react';

function MemoriesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [memories, setMemories] = useState([]);
  const [filters, setFilters] = useState({ classId: '', date: '', caption: '' });
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState({ open: false, id: null });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMemories, setTotalMemories] = useState(0);

  useEffect(() => { document.title = 'Memories | Toy Library'; loadClasses(); loadMemories(); }, []);
  useEffect(() => { setPage(1); loadMemories(1); }, [filters]);

  const loadClasses = async () => {
    try { const res = await fetchClasses(); setClasses(res.data.classes); } catch { toast.error('Failed to load classes'); }
  };

  const loadMemories = async (pageNum = page) => {
    try {
      const res = await fetchAllMemories({ ...filters, page: pageNum, limit: 50 });
      setMemories(res.data.memories);
      setTotalPages(res.data.pages || 1);
      setTotalMemories(res.data.total || 0);
    }
    catch { toast.error('Failed to load memories'); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteMemory(id); loadMemories(); } catch { toast.error('Failed to delete photo'); }
  };

  const handleLike = async (id) => {
    try {
      const res = await toggleMemoryLike(id);
      setMemories((prev) => prev.map((m) =>
        m._id === id ? { ...m, liked: res.data.liked, likeCount: res.data.likeCount } : m
      ));
    } catch { toast.error('Failed to like photo'); }
  };

  const isLiked = (item) => item.likes?.some((uid) => uid === user?._id) || item.liked;

  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer mb-2">
        <ArrowLeft size={14} /> Back
      </button>
      <PageHeader title="Memories" description="Browse and manage all uploaded photos" />

      <Card className="p-5">
        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                placeholder="Search by caption..."
                value={filters.caption}
                onChange={(e) => setFilters({ ...filters, caption: e.target.value })}
                className="w-full rounded-lg border border-border pl-9 pr-3 py-2 text-sm text-text-body outline-none focus:border-primary bg-page"
              />
            </div>
          </div>
          <div className="flex-1 min-w-[200px]">
            <Select label="Class" value={filters.classId} onChange={(e) => setFilters({ ...filters, classId: e.target.value })} options={[{ value: '', label: 'All Classes' }, ...classes.map((c) => ({ value: c._id, label: c.name }))]} />
          </div>
          <div className="flex-1 min-w-[200px]">
            <Input label="Date" type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} />
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : memories.length === 0 ? (
        <Card className="p-12">
          <EmptyState icon={Camera} title="No memories found" message="Upload some from the Sessions page!" action={<Link to="/sessions"><Button>Go to Sessions</Button></Link>} />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {memories.map((memory) => (
              <div key={memory._id} className="relative group">
                <img src={memory.imageUrl} alt={memory.caption || 'Memory'} className="w-full h-48 object-cover rounded-xl border border-border" />
                <div className="absolute inset-0 rounded-xl bg-black/0 group-hover:bg-black/30 transition-colors" />
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  {user?.role === 'admin' && (
                    <button onClick={() => setConfirm({ open: true, id: memory._id })} className="bg-danger text-white w-7 h-7 rounded-full flex items-center justify-center hover:bg-danger/80 transition-colors cursor-pointer">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <span className="bg-black/60 text-white px-2 py-1 rounded text-xs">{memory.classId?.name || 'Unknown'}</span>
                </div>
                <div className="mt-2 flex items-center justify-between px-1">
                  {memory.caption && <p className="text-xs text-text-muted truncate">{memory.caption}</p>}
                  <button
                    onClick={() => handleLike(memory._id)}
                    className={`flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-colors cursor-pointer ${
                      isLiked(memory) ? 'text-primary bg-primary-light font-medium' : 'text-text-muted hover:bg-page'
                    }`}
                  >
                    <ThumbsUp size={13} /> {memory.likeCount || 0}
                  </button>
                </div>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <span className="text-xs text-text-muted">Page {page} of {totalPages} ({totalMemories} total)</span>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => { const np = page - 1; setPage(np); loadMemories(np); }}>Previous</Button>
                <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => { const np = page + 1; setPage(np); loadMemories(np); }}>Next</Button>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirm.open}
        title="Delete Photo"
        message="Delete this photo?"
        onConfirm={async () => { setConfirm({ open: false, id: null }); await handleDelete(confirm.id); }}
        onCancel={() => setConfirm({ open: false, id: null })}
      />
    </div>
  );
}

export default MemoriesPage;
