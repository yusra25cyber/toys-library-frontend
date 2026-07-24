import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchToyTypes, createToyType, updateToyType, deleteToyType } from '../services/api';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { toast } from 'sonner';
import { validate, rules } from '../lib/utils';
import { Pencil, Trash2, Puzzle, ArrowLeft } from 'lucide-react';

function ToyTypesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [toyTypes, setToyTypes] = useState([]);
  const [newType, setNewType] = useState({ name: '', icon: '' });
  const [typeError, setTypeError] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState({ open: false, id: null });
  const [editingType, setEditingType] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', icon: '' });
  const canManage = user?.role !== 'viewer';
  const randomIcons = ['🧸', '🔨', '🎎', '🧩', '🃏', '✏️', '🎲', '🎨', '🚗', '⚽', '🦁', '🎯', '🏀', '🎵'];

  useEffect(() => { document.title = 'Toy Types | Toy Library'; loadToyTypes(); }, []);

  const loadToyTypes = async () => {
    try { const res = await fetchToyTypes(); setToyTypes(res.data.toyTypes); } catch {}
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const fieldErrors = validate({ name: [rules.required('Toy type name is required')] }, { name: newType.name });
    setTypeError(fieldErrors.name || '');
    if (fieldErrors.name) return;
    const icon = newType.icon || randomIcons[Math.floor(Math.random() * randomIcons.length)];
    setLoading(true);
    try {
      await createToyType({ name: newType.name, icon });
      setNewType({ name: '', icon: '' });
      toast.success('Toy type added');
      loadToyTypes();
    } catch (err) { toast.error(err.response?.data?.message || 'Could not add'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteToyType(id); toast.success('Deleted'); loadToyTypes(); }
    catch { toast.error('Could not delete'); }
  };

  const openEditModal = (type) => {
    setEditingType(type);
    setEditForm({ name: type.name || '', icon: type.icon || '' });
  };

  const handleUpdateType = async () => {
    if (!editingType || !editForm.name.trim()) return;
    const icon = editForm.icon || randomIcons[Math.floor(Math.random() * randomIcons.length)];
    try {
      await updateToyType(editingType._id, { name: editForm.name, icon });
      toast.success('Toy type updated');
      setEditingType(null);
      setEditForm({ name: '', icon: '' });
      loadToyTypes();
    } catch (err) { toast.error(err.response?.data?.message || 'Could not update'); }
  };

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer mb-2">
        <ArrowLeft size={14} /> Back
      </button>
      <PageHeader title="Toy Types" description="Define the categories of toys available" />

      {canManage && (
        <Card className="p-5">
          <form onSubmit={handleAdd} className="flex gap-3 items-center">
            <input
              type="text"
              placeholder="😀"
              value={newType.icon}
              onChange={(e) => { const lastChar = [...e.target.value].pop() || ''; setNewType({ ...newType, icon: lastChar }); }}
              className="w-12 h-12 rounded-lg border border-border text-center text-xl outline-none focus:border-primary"
            />
            <Input placeholder="Toy type name..." value={newType.name} onChange={(e) => { setNewType({ ...newType, name: e.target.value }); setTypeError(''); }} error={typeError} className="flex-1" />
            <Button type="submit" loading={loading}>+ Add</Button>
          </form>
        </Card>
      )}

      {toyTypes.length === 0 ? (
        <EmptyState icon={Puzzle} title="No toy types" message="Toy types define the categories of toys available for distribution. Add your first toy type to start assigning toys to students." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {toyTypes.map((type) => (
            <Card key={type._id} className="p-4 flex items-center justify-between hover:shadow-md transition-shadow group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-warning-light rounded-lg flex items-center justify-center text-xl">{type.icon}</div>
                <span className="font-medium text-text-heading text-sm">{type.name}</span>
              </div>
              {canManage && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEditModal(type)} className="p-2 text-text-muted hover:text-primary hover:bg-primary-light rounded-lg transition-colors cursor-pointer" title="Edit"><Pencil size={16} /></button>
                  <button onClick={() => setConfirm({ open: true, id: type._id })} className="p-2 text-text-muted hover:text-danger hover:bg-danger-light rounded-lg transition-colors cursor-pointer" title="Delete"><Trash2 size={16} /></button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!editingType} onClose={() => { setEditingType(null); setEditForm({ name: '', icon: '' }); }} title="Edit Toy Type">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="😀"
              value={editForm.icon}
              onChange={(e) => { const lastChar = [...e.target.value].pop() || ''; setEditForm({ ...editForm, icon: lastChar }); }}
              className="w-14 h-14 rounded-lg border border-border text-center text-2xl outline-none focus:border-primary"
            />
            <Input placeholder="Toy type name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="flex-1" />
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => { setEditingType(null); setEditForm({ name: '', icon: '' }); }}>Cancel</Button>
            <Button className="flex-1" onClick={handleUpdateType}>Save</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirm.open}
        title="Delete Toy Type"
        message="Delete this toy type?"
        onConfirm={async () => { setConfirm({ open: false, id: null }); await handleDelete(confirm.id); }}
        onCancel={() => setConfirm({ open: false, id: null })}
      />
    </div>
  );
}

export default ToyTypesPage;
