import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchStudentProfile } from '../services/api';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { toast } from 'sonner';
import { getErrorMessage } from '../lib/utils';
import { ArrowLeft, BookOpen, CheckCircle, Package, AlertTriangle } from 'lucide-react';

function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { document.title = 'Student Profile | Toy Library'; loadProfile(); }, [id]);

  const loadProfile = async () => {
    try { const res = await fetchStudentProfile(id); setData(res.data); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load student profile')); }
    finally { setLoading(false); }
  };

  if (loading) return (
    <div className="space-y-6">
      <Skeleton className="h-5 w-32 rounded-md" />
      <Skeleton className="h-28 rounded-xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
      <Skeleton className="h-72 rounded-xl" />
    </div>
  );

  if (!data) {
    return (
      <div className="text-center py-16">
        <p className="text-text-muted">Student not found.</p>
        <Link to="/students" className="text-primary font-medium mt-4 inline-block no-underline hover:underline">Back to Students</Link>
      </div>
    );
  }

  const { student, history, stats } = data;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer">
        <ArrowLeft size={14} /> Back
      </button>

      <Card className="p-6">
        <div className="flex items-center gap-4">
          <Avatar name={student.name} className="w-16 h-16 text-2xl" />
          <div>
            <h1 className="text-xl font-bold text-text-heading">{student.name}</h1>
            <p className="text-sm text-text-muted">{student.classId?.name || 'Unknown Class'} &bull; Roll: {student.rollNumber || 'N/A'}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard value={stats.totalBorrowed} label="Total Borrowed" accent="primary" icon={BookOpen} />
        <StatCard value={stats.totalReturned} label="Returned" accent="success" icon={CheckCircle} />
        <StatCard value={stats.currentlyTaken} label="Currently Has" accent="warning" icon={Package} />
        <StatCard value={stats.totalOverdue} label="Overdue" accent="danger" icon={AlertTriangle} />
      </div>

      <Card>
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-text-heading">Borrowing History</h2>
        </div>
        {history.length === 0 ? (
          <EmptyState icon={BookOpen} title="No borrowing history" message="This student hasn't borrowed any toys yet. Assign a toy during a session to get started." />
        ) : (
          <div className="divide-y divide-border">
            {history.map((item) => (
              <div key={item._id} className="px-5 py-4 flex items-center justify-between hover:bg-primary-light/20 transition-colors">
                <div className="flex items-center gap-3">
                  <Avatar name={item.toyTypeId?.name || 'T'} />
                  <div>
                    <p className="text-sm font-medium text-text-heading">{item.toyTypeId?.name || 'Toy'}{item.toyName ? ` — ${item.toyName}` : ''}</p>
                    <p className="text-xs text-text-muted">{new Date(item.dateAssigned).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {item.dateReturned && <span className="text-xs text-success font-medium">Returned {new Date(item.dateReturned).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>}
                  <Badge variant={item.status}>{item.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export default StudentProfilePage;
