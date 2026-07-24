import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchAuditLogs } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { History, Lock, ArrowLeft } from 'lucide-react';

function AuditLogPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [resource, setResource] = useState('');

  useEffect(() => { document.title = 'Audit Log | Toy Library'; loadLogs(); }, [page, resource]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await fetchAuditLogs({ page, limit: 30, resource: resource || undefined });
      setLogs(res.data.logs);
      setTotalPages(res.data.pages);
    } catch { toast.error('Failed to load audit logs'); }
    finally { setLoading(false); }
  };

  const actionColors = {
    create: 'bg-success-light text-success',
    update: 'bg-primary-light text-primary',
    delete: 'bg-danger-light text-danger',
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

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer mb-2">
        <ArrowLeft size={14} /> Back
      </button>
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer mb-2">
        <ArrowLeft size={14} /> Back
      </button>
      <PageHeader title="Audit Log" description="Track all changes made in the system" />

      <Card className="p-5">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-48">
            <Select
              value={resource}
              onChange={(e) => { setResource(e.target.value); setPage(1); }}
              options={[
                { value: '', label: 'All Resources' },
                { value: 'Class', label: 'Classes' },
                { value: 'Student', label: 'Students' },
                { value: 'ToyType', label: 'Toy Types' },
                { value: 'Session', label: 'Sessions' },
                { value: 'Assignment', label: 'Assignments' },
                { value: 'Memory', label: 'Memories' },
              ]}
            />
          </div>
          <span className="text-sm text-text-muted">Page {page} of {totalPages}</span>
        </div>

        {loading ? (
          <Spinner size="md" />
        ) : logs.length === 0 ? (
          <EmptyState icon={History} title="No audit logs" message="Audit logs track all changes made in the system. They will appear here once actions are performed." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-text-muted text-xs uppercase tracking-wider">
                  <th className="pb-3 pr-4 font-medium">Time</th>
                  <th className="pb-3 pr-4 font-medium">User</th>
                  <th className="pb-3 pr-4 font-medium">Action</th>
                  <th className="pb-3 pr-4 font-medium">Resource</th>
                  <th className="pb-3 font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-primary-light/20 transition-colors">
                    <td className="py-3 pr-4 whitespace-nowrap text-text-muted">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-text-heading font-medium">
                      {log.user?.name || 'Unknown'}
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium capitalize ${actionColors[log.action]}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-text-body">{log.resource}</td>
                    <td className="py-3 text-text-body">{log.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <span className="text-sm text-text-muted px-2">Page {page} of {totalPages}</span>
            <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        )}
      </Card>
    </div>
  );
}

export default AuditLogPage;
