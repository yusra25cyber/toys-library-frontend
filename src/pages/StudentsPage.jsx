import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { useAuth } from '../context/AuthContext';
import API, { fetchClasses, fetchStudents, createStudent, updateStudent, deleteStudent, bulkCreateStudents } from '../services/api';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Avatar } from '../components/ui/Avatar';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { toast } from 'sonner';
import { validate, rules } from '../lib/utils';
import { BookOpen, Pencil, Trash2, Upload, Users, X, UserPlus, School } from 'lucide-react';

function StudentsPage() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedClassName, setSelectedClassName] = useState('');
  const [students, setStudents] = useState([]);
  const [newStudent, setNewStudent] = useState({ name: '', rollNumber: '' });
  const [studentErrors, setStudentErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', rollNumber: '' });
  const [search, setSearch] = useState('');
  const [searchParams] = useSearchParams();
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkPreview, setBulkPreview] = useState([]);
  const [confirm, setConfirm] = useState({ open: false, id: null });
  const [bulkLoading, setBulkLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const fileRef = useRef();
  const canManage = user?.role !== 'viewer';

  useEffect(() => {
    document.title = 'Students | Toy Library';
    loadClasses();
    const classIdFromUrl = searchParams.get('classId');
    const classNameFromUrl = searchParams.get('className');
    if (classIdFromUrl) {
      setSelectedClass(classIdFromUrl);
      setSelectedClassName(decodeURIComponent(classNameFromUrl || ''));
    }
  }, []);

  useEffect(() => {
    if (selectedClass) loadStudents(selectedClass, search, 1);
    else setStudents([]);
    setPage(1);
  }, [selectedClass, search]);

  const loadClasses = async () => {
    try { const res = await fetchClasses(); setClasses(res.data.classes); } catch {}
  };

  const loadStudents = async (classId, searchTerm = '', pageNum = 1) => {
    try {
      const res = await API.get('/students', { params: { classId, search: searchTerm, page: pageNum, limit: 50 } });
      setStudents(res.data.students);
      setTotalPages(res.data.pages || 1);
    } catch { toast.error('Failed to load students'); }
  };

  const selectClass = (classId) => {
    setSelectedClass(classId);
    const cls = classes.find((c) => c._id === classId);
    setSelectedClassName(cls ? cls.name : '');
    setSearch('');
    setPage(1);
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    const fieldErrors = validate({ name: [rules.required('Student name is required')] }, { name: newStudent.name });
    setStudentErrors(fieldErrors);
    if (fieldErrors.name) return;
    if (!selectedClass) return;
    setLoading(true);
    try {
      await createStudent({ name: newStudent.name, rollNumber: newStudent.rollNumber, classId: selectedClass });
      setNewStudent({ name: '', rollNumber: '' });
      setPage(1);
      setSearch('');
      toast.success('Student added');
      loadStudents(selectedClass, '', 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add student');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteStudent(id); setPage(1); setSearch(''); toast.success('Student removed'); loadStudents(selectedClass, '', 1); }
    catch { toast.error('Could not delete student'); }
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setEditForm({ name: student.name || '', rollNumber: student.rollNumber || '' });
  };

  const handleUpdateStudent = async () => {
    if (!editingStudent || !editForm.name.trim()) return;
    try {
      await updateStudent(editingStudent._id, { name: editForm.name, rollNumber: editForm.rollNumber });
      setPage(1);
      setSearch('');
      toast.success('Student updated');
      setEditingStudent(null);
      setEditForm({ name: '', rollNumber: '' });
      loadStudents(selectedClass, '', 1);
    } catch (err) { toast.error(err.response?.data?.message || 'Could not update'); }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const workbook = XLSX.read(evt.target.result, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(sheet);
      const preview = data.map((row) => ({
        name: row['Name'] || row['name'] || row['Student Name'] || '',
        rollNumber: row['Roll'] || row['roll'] || row['Roll Number'] || '',
      })).filter((s) => s.name.trim());
      setBulkPreview(preview);
      setShowBulkModal(true);
    };
    reader.readAsBinaryString(file);
  };

  const handleBulkUpload = async () => {
    if (!selectedClass || bulkPreview.length === 0) return;
    setBulkLoading(true);
    try {
      const res = await bulkCreateStudents({ students: bulkPreview, classId: selectedClass });
      setPage(1);
      setSearch('');
      toast.success(res.data.message);
      setShowBulkModal(false);
      setBulkPreview([]);
      loadStudents(selectedClass, '', 1);
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) { toast.error(err.response?.data?.message || 'Bulk upload failed'); }
    finally { setBulkLoading(false); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={selectedClass ? selectedClassName : 'Students'} description={selectedClass ? 'Manage students in this class' : 'Select a class to view and manage students'} />

      {!selectedClass ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <Card key={cls._id} className="p-5 hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer group" onClick={() => selectClass(cls._id)}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary-hover rounded-xl flex items-center justify-center shadow-sm">
                  <School size={22} className="text-white" />
                </div>
                <div>
                  <p className="font-semibold text-text-heading">{cls.name}</p>
                  <p className="text-xs text-text-muted">Click to view students</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => { setSelectedClass(''); setSelectedClassName(''); setStudents([]);     setSearch('');
    setPage(1);
  }}>
              ← Back to Classes
            </Button>
            {search && <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setPage(1); }}>Clear search</Button>}
          </div>

          {canManage && (
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-text-heading">Add Student to {selectedClassName}</h2>
                <label className="cursor-pointer">
                  <Button variant="secondary" size="sm" as="span">
                    <Upload size={14} />
                    Upload Excel/CSV
                  </Button>
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" ref={fileRef} />
                </label>
              </div>
              <form onSubmit={handleAddStudent} className="flex gap-3 flex-wrap" noValidate>
                <Input placeholder="Student name..." value={newStudent.name} onChange={(e) => { setNewStudent({ ...newStudent, name: e.target.value }); setStudentErrors({}); }} error={studentErrors.name} className="flex-1 min-w-[200px]" />
                <Input placeholder="Roll number (optional)" value={newStudent.rollNumber} onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })} className="w-40" />
                <Button type="submit" disabled={loading}>{loading ? 'Adding...' : '+ Add'}</Button>
              </form>
              <p className="text-xs text-text-muted mt-3">Excel columns should be named <strong>Name</strong> and <strong>Roll</strong></p>
            </Card>
          )}

          <Card>
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Input placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-64" />
              </div>
              <span className="text-xs font-medium text-text-muted bg-page rounded-full px-2.5 py-1">{students.length} student{students.length !== 1 ? 's' : ''}</span>
            </div>
            {students.length === 0 ? (
              <EmptyState
                icon={Users}
                title={search ? 'No results' : 'No students added yet'}
                message={search ? `No students found matching "${search}"` : `No students have been added to ${selectedClassName} yet.`}
                action={canManage && !search ? <Button size="sm" onClick={() => document.querySelector('input[placeholder="Student name..."]')?.focus()}><UserPlus size={14} /> Add Student</Button> : null}
              />
            ) : (
              <>
                <div className="divide-y divide-border">
                  {students.map((student, index) => (
                    <div key={student._id} className="px-5 py-4 flex items-center justify-between hover:bg-page transition-colors group">
                      <div className="flex items-center gap-3">
                        <Avatar name={student.name} />
                        <div>
                          <Link to={`/students/${student._id}`} className="text-sm font-medium text-text-heading hover:text-primary transition-colors no-underline">{student.name}</Link>
                          <p className="text-xs text-text-muted">Roll: {student.rollNumber || 'N/A'}</p>
                        </div>
                      </div>
          {canManage && user?.role !== 'volunteer' && (
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEditModal(student)} className="p-2 text-text-muted hover:text-primary hover:bg-primary-light rounded-lg transition-colors cursor-pointer"><Pencil size={16} /></button>
                          <button onClick={() => setConfirm({ open: true, id: student._id })} className="p-2 text-text-muted hover:text-danger hover:bg-danger-light rounded-lg transition-colors cursor-pointer"><Trash2 size={16} /></button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="px-5 py-3 border-t border-border flex items-center justify-between">
                    <span className="text-xs text-text-muted">Page {page} of {totalPages}</span>
                    <div className="flex gap-2">
                      <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => { const np = page - 1; setPage(np); loadStudents(selectedClass, search, np); }}>Previous</Button>
                      <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => { const np = page + 1; setPage(np); loadStudents(selectedClass, search, np); }}>Next</Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </Card>
        </>
      )}

      <Modal open={showBulkModal} onClose={() => { setShowBulkModal(false); setBulkPreview([]); }} title={`Preview — ${bulkPreview.length} students found`}>
        <p className="text-xs text-text-muted mb-4">Adding to <strong>{selectedClassName}</strong>. Duplicates skipped automatically.</p>
        <div className="bg-page rounded-lg overflow-hidden mb-4 max-h-60 overflow-y-auto border border-border">
          {bulkPreview.map((s, i) => (
            <div key={i} className="px-4 py-2.5 flex items-center justify-between border-b border-border last:border-0">
              <span className="text-sm font-medium text-text-heading">{s.name}</span>
              <span className="text-xs text-text-muted">{s.rollNumber || 'No roll'}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => { setShowBulkModal(false); setBulkPreview([]); }}>Cancel</Button>
          <Button className="flex-1" onClick={handleBulkUpload} loading={bulkLoading}>Add {bulkPreview.length} Students</Button>
        </div>
      </Modal>

      <Modal open={!!editingStudent} onClose={() => { setEditingStudent(null); setEditForm({ name: '', rollNumber: '' }); }} title="Edit Student">
        <div className="space-y-4">
          <Input placeholder="Student name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
          <Input placeholder="Roll number" value={editForm.rollNumber} onChange={(e) => setEditForm({ ...editForm, rollNumber: e.target.value })} />
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => { setEditingStudent(null); setEditForm({ name: '', rollNumber: '' }); }}>Cancel</Button>
            <Button className="flex-1" onClick={handleUpdateStudent}>Save</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirm.open}
        title="Delete Student"
        message="Delete this student?"
        onConfirm={async () => { setConfirm({ open: false, id: null }); await handleDelete(confirm.id); }}
        onCancel={() => setConfirm({ open: false, id: null })}
      />
    </div>
  );
}

export default StudentsPage;
