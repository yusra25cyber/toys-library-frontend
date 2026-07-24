import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API, { fetchClasses, fetchUsers, createUser, updateUser, deleteUser } from '../services/api';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Skeleton } from '../components/ui/Skeleton';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { toast } from 'sonner';
import { getErrorMessage } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Pencil, Trash2, Users, Shield, Mail, Lock, X, ArrowLeft } from 'lucide-react';

const roleOptions = [
  { value: 'admin', label: 'Admin' },
  { value: 'volunteer', label: 'Volunteer' },
  { value: 'viewer', label: 'Viewer' },
];

function UsersManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState({ open: false, id: null });
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'viewer', classIds: [],
  });

  useEffect(() => { document.title = 'Users | Toy Library'; loadData(); }, []);

  const loadData = async () => {
    try {
      const [usersRes, classesRes] = await Promise.all([
        fetchUsers(), fetchClasses(),
      ]);
      setUsers(usersRes.data.users);
      setClasses(classesRes.data.classes);
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to load users')); }
    finally { setLoading(false); }
  };

  const resetForm = () => {
    setForm({ name: '', email: '', password: '', role: 'viewer', classIds: [] });
    setEditingId(null);
    setShowForm(false);
  };

  const startCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const startEdit = (u) => {
    setForm({
      name: u.name || '',
      email: u.email || '',
      password: '',
      role: u.role || 'viewer',
      classIds: (u.classIds || []).map(c => c._id || c),
    });
    setEditingId(u._id);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      toast.error('Name and email are required');
      return;
    }
    if (!editingId && !form.password) {
      toast.error('Password is required for new users');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const payload = { name: form.name, email: form.email, role: form.role, classIds: form.classIds };
        await updateUser(editingId, payload);
        toast.success('User updated');
      } else {
        await createUser({ ...form, classIds: form.classIds });
        toast.success('User created');
      }
      resetForm();
      loadData();
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to save user')); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteUser(id);
      toast.success('User deleted');
      loadData();
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to delete user')); }
  };

  const toggleClass = (classId) => {
    setForm(prev => ({
      ...prev,
      classIds: prev.classIds.includes(classId)
        ? prev.classIds.filter(c => c !== classId)
        : [...prev.classIds, classId],
    }));
  };

  if (user?.role !== 'admin') {
    return (
      <Card className="p-12 text-center">
        <Shield size={48} className="mx-auto mb-4 text-text-muted" strokeWidth={1.5} />
        <h2 className="text-lg font-bold text-text-heading mb-2">Access Denied</h2>
        <p className="text-text-muted mb-6">Only admins can manage users.</p>
        <Link to="/dashboard" className="no-underline"><Button>Go Home</Button></Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer mb-2">
        <ArrowLeft size={14} /> Back
      </button>
      <PageHeader title="User Management" description="Create, edit, and manage staff accounts">
        <Button onClick={startCreate}><UserPlus size={16} /> Create User</Button>
      </PageHeader>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-text-heading">{editingId ? 'Edit User' : 'Create User'}</h2>
              <button type="button" onClick={resetForm} className="text-text-muted hover:text-text-body cursor-pointer bg-transparent border-none"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label={editingId ? 'New Password (leave blank to keep)' : 'Password'} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editingId} />
              <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} options={roleOptions} />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-heading">Class Assignments</label>
              <div className="flex flex-wrap gap-2">
                {classes.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => toggleClass(c._id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                      form.classIds.includes(c._id)
                        ? 'bg-primary-light text-primary border-primary/30'
                        : 'bg-white text-text-body border-border hover:bg-page'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
                {classes.length === 0 && <p className="text-xs text-text-muted">No classes available. Create one first.</p>}
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>
              <Button type="submit" loading={saving}>{editingId ? 'Save Changes' : 'Create User'}</Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-heading">All Users ({users.length})</h2>
          <div className="flex gap-2 flex-wrap">
            {['admin', 'volunteer', 'viewer'].map(role => (
              <span key={role} className="text-xs text-text-muted capitalize">
                {role}: {users.filter(u => u.role === role).length}
              </span>
            ))}
          </div>
        </div>
        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
          </div>
        ) : users.length === 0 ? (
          <EmptyState icon={Users} title="No users found" message="Create your first user to get started." action={<Button onClick={startCreate}><UserPlus size={16} /> Create User</Button>} />
        ) : (
          <div className="divide-y divide-border">
            {users.map((u) => (
              <div key={u._id} className="px-5 py-3 flex items-center justify-between hover:bg-page transition-colors group">
                <Link to={`/profile/${u._id}`} className="no-underline flex items-center gap-3 flex-1 min-w-0">
                  <Avatar src={u.avatar} name={u.name} seed={u._id} size="md" shape="circle" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-text-heading">{u.nickname || u.name}</span>
                      <Badge variant={u.role}>{u.role}</Badge>
                    </div>
                    <p className="text-xs text-text-muted">{u.email}</p>
                    {u.classIds?.length > 0 && (
                      <p className="text-xs text-primary mt-0.5">{u.classIds.map(c => c.name || c).join(', ')}</p>
                    )}
                  </div>
                </Link>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button onClick={() => startEdit(u)} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-primary hover:bg-primary-light transition-colors cursor-pointer bg-transparent border-none" title="Edit user">
                    <Pencil size={14} />
                  </button>
                  {u._id !== user?._id && (
                    <button onClick={() => setConfirm({ open: true, id: u._id })} className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-danger hover:bg-danger-light transition-colors cursor-pointer bg-transparent border-none" title="Delete user">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirm.open}
        title="Delete User"
        message="Delete this user? This cannot be undone."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={async () => { setConfirm({ open: false, id: null }); await handleDelete(confirm.id); }}
        onCancel={() => setConfirm({ open: false, id: null })}
      />
    </div>
  );
}

export default UsersManagementPage;
