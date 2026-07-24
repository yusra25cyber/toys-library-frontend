import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchClasses, createClass, updateClass, deleteClass } from '../services/api';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { toast } from 'sonner';
import { validate, rules } from '../lib/utils';
import { BookOpen, Pencil, Trash2, UserPlus, ArrowLeft } from 'lucide-react';

function ClassesPage() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [newClassName, setNewClassName] = useState('');
  const [classError, setClassError] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState({ open: false, id: null });
  const [editingClass, setEditingClass] = useState(null);
  const [editName, setEditName] = useState('');
  const navigate = useNavigate();
  const canManage = user?.role === 'admin';

  useEffect(() => { document.title = 'Classes | Toy Library'; loadClasses(); }, []);

  const loadClasses = async () => {
    try { const res = await fetchClasses(); setClasses(res.data.classes); }
    catch (err) { console.error(err); }
  };

  const handleAddClass = async (e) => {
    e.preventDefault();
    const fieldErrors = validate({ name: [rules.required('Class name is required')] }, { name: newClassName });
    setClassError(fieldErrors.name || '');
    if (fieldErrors.name) return;
    setLoading(true);
    try {
      await createClass(newClassName);
      setNewClassName('');
      toast.success('Class added successfully');
      loadClasses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create class');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteClass(id);
      toast.success('Class deleted');
      loadClasses();
    } catch { toast.error('Could not delete class'); }
  };

  const openEditModal = (cls) => {
    setEditingClass(cls);
    setEditName(cls.name);
  };

  const handleUpdate = async () => {
    if (!editName.trim() || !editingClass) return;
    try {
      await updateClass(editingClass._id, { name: editName });
      toast.success('Class updated successfully');
      setEditingClass(null);
      setEditName('');
      loadClasses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update class');
    }
  };

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer mb-2">
        <ArrowLeft size={14} /> Back
      </button>
      <PageHeader title="Classes" description="Add, edit and manage your school classes" />

      {canManage && (
        <Card className="p-5">
          <form onSubmit={handleAddClass} className="flex gap-3">
            <Input placeholder="Enter class name..." value={newClassName} onChange={(e) => { setNewClassName(e.target.value); setClassError(''); }} error={classError} className="flex-1" />
            <Button type="submit" loading={loading}>+ Add Class</Button>
          </form>
        </Card>
      )}

      {classes.length === 0 ? (
        <EmptyState icon={BookOpen} title="No classes yet" message="Classes group students together for toy distribution sessions. Create your first class to get started." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classes.map((cls) => (
            <Card key={cls._id} className="p-4 flex items-center justify-between hover:shadow-md hover:border-primary/30 transition-all duration-200 group cursor-pointer" onClick={() => navigate(`/students?classId=${cls._id}&className=${encodeURIComponent(cls.name)}`)}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-hover rounded-lg flex items-center justify-center shadow-sm">
                  <BookOpen size={18} className="text-white" />
                </div>
                <div>
                  <span className="font-medium text-text-heading text-sm">{cls.name}</span>
                  <p className="text-xs text-text-muted mt-0.5">{cls.studentCount || 0} student{(cls.studentCount || 0) !== 1 ? 's' : ''} &middot; {cls.sessionCount || 0} session{(cls.sessionCount || 0) !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/students?classId=${cls._id}&className=${encodeURIComponent(cls.name)}`)}>
                  <UserPlus size={14} /> Students
                </Button>
                {canManage && (
                  <>
                    <button onClick={() => openEditModal(cls)} className="p-2 text-text-muted hover:text-primary hover:bg-primary-light rounded-lg transition-colors cursor-pointer" title="Edit class">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => setConfirm({ open: true, id: cls._id })} className="p-2 text-text-muted hover:text-danger hover:bg-danger-light rounded-lg transition-colors cursor-pointer" title="Delete class">
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!editingClass} onClose={() => { setEditingClass(null); setEditName(''); }} title="Edit Class">
        <div className="space-y-4">
          <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => { setEditingClass(null); setEditName(''); }}>Cancel</Button>
            <Button className="flex-1" onClick={handleUpdate}>Save</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirm.open}
        title="Delete Class"
        message="Are you sure you want to delete this class?"
        onConfirm={async () => { setConfirm({ open: false, id: null }); await handleDelete(confirm.id); }}
        onCancel={() => setConfirm({ open: false, id: null })}
      />
    </div>
  );
}

export default ClassesPage;
