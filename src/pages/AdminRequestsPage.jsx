import { useState, useEffect } from 'react';
import { fetchAdminRequests, approveAdminRequest, rejectAdminRequest, fetchVolunteerRequests, approveVolunteerRequest, rejectVolunteerRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { toast } from 'sonner';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldX, Lock, UserCheck, UserPlus, ArrowLeft } from 'lucide-react';

function AdminRequestsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [adminRequests, setAdminRequests] = useState([]);
  const [volunteerRequests, setVolunteerRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState({ open: false, id: null, type: '' });

  useEffect(() => { document.title = 'Admin Requests | Toy Library'; loadRequests(); }, []);

  const loadRequests = async () => {
    try {
      const [adminRes, volRes] = await Promise.all([
        fetchAdminRequests(),
        fetchVolunteerRequests(),
      ]);
      setAdminRequests(adminRes.data.requests);
      setVolunteerRequests(volRes.data.requests);
    } catch { toast.error('Failed to load requests'); } finally { setLoading(false); }
  };

  const handleApproveAdmin = async (id) => {
    try { await approveAdminRequest(id); toast.success('Admin request approved. Email sent.'); loadRequests(); }
    catch { toast.error('Could not approve request'); }
  };

  const handleRejectAdmin = async (id) => {
    try { await rejectAdminRequest(id); toast.success('Admin request rejected.'); loadRequests(); }
    catch { toast.error('Could not reject request'); }
  };

  const handleApproveVolunteer = async (id) => {
    try { await approveVolunteerRequest(id); toast.success('Volunteer approved. Email sent.'); loadRequests(); }
    catch { toast.error('Could not approve volunteer'); }
  };

  const handleRejectVolunteer = async (id) => {
    try { await rejectVolunteerRequest(id); toast.success('Volunteer request rejected.'); loadRequests(); }
    catch { toast.error('Could not reject request'); }
  };

  if (user?.role !== 'admin') {
    return (
      <Card className="p-12 text-center">
        <Lock size={48} className="mx-auto mb-4 text-text-muted" strokeWidth={1.5} />
        <h2 className="text-lg font-bold text-text-heading mb-2">Access Denied</h2>
        <p className="text-text-muted mb-6">Only admins can view this page.</p>
        <Link to="/dashboard" className="no-underline"><Button>Go Home</Button></Link>
      </Card>
    );
  }

  if (loading) return <Spinner size="md" />;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer mb-2">
        <ArrowLeft size={14} /> Back
      </button>
      <PageHeader title="Requests" description="Approve or reject people requesting access" />

      <Card>
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <UserPlus size={16} className="text-info" />
          <h2 className="text-sm font-semibold text-text-heading">Volunteer Requests — {volunteerRequests.length}</h2>
        </div>
        {volunteerRequests.length === 0 ? (
          <EmptyState icon={UserCheck} title="No pending volunteer requests" message="Volunteer requests will appear here when someone registers as a volunteer and awaits approval." />
        ) : (
          <div className="divide-y divide-border">
            {volunteerRequests.map((req) => (
              <div key={req._id} className="px-5 py-4 flex items-center justify-between hover:bg-primary-light/20 transition-colors">
                <div className="flex items-center gap-3">
                  <Avatar name={req.name} />
                  <div>
                    <p className="text-sm font-medium text-text-heading">{req.name}</p>
                    <p className="text-xs text-text-muted">{req.email}</p>
                    <p className="text-xs text-text-muted">Requested: {new Date(req.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="primary" onClick={() => handleApproveVolunteer(req._id)}>
                    <ShieldCheck size={14} /> Approve
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setConfirm({ open: true, id: req._id, type: 'volunteer' })}>
                    <ShieldX size={14} /> Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <ShieldCheck size={16} className="text-success" />
          <h2 className="text-sm font-semibold text-text-heading">Admin Requests — {adminRequests.length}</h2>
        </div>
        {adminRequests.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="All clear" message="No pending admin requests." />
        ) : (
          <div className="divide-y divide-border">
            {adminRequests.map((req) => (
              <div key={req._id} className="px-5 py-4 flex items-center justify-between hover:bg-primary-light/20 transition-colors">
                <div className="flex items-center gap-3">
                  <Avatar name={req.name} />
                  <div>
                    <p className="text-sm font-medium text-text-heading">{req.name}</p>
                    <p className="text-xs text-text-muted">{req.email}</p>
                    <p className="text-xs text-text-muted">Requested: {new Date(req.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="primary" onClick={() => handleApproveAdmin(req._id)}>
                    <ShieldCheck size={14} /> Approve
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setConfirm({ open: true, id: req._id, type: 'admin' })}>
                    <ShieldX size={14} /> Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirm.open}
        title={confirm.type === 'volunteer' ? 'Reject Volunteer' : 'Reject Admin Request'}
        message={confirm.type === 'volunteer' ? 'Reject this volunteer request?' : 'Reject this admin request?'}
        confirmLabel="Reject"
        variant="danger"
        onConfirm={async () => {
          setConfirm({ open: false, id: null, type: '' });
          if (confirm.type === 'volunteer') await handleRejectVolunteer(confirm.id);
          else await handleRejectAdmin(confirm.id);
        }}
        onCancel={() => setConfirm({ open: false, id: null, type: '' })}
      />
    </div>
  );
}

export default AdminRequestsPage;
