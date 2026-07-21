import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  fetchClasses, fetchStudents, fetchSession, createSession,
  fetchAllSessions, fetchAssignments, createAssignment, markReturned, deleteAssignment,
  fetchToyTypes, fetchMemories, createMemory, deleteMemory, fetchSessionsByMonth,
} from '../services/api';
import API from '../services/api';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Input } from '../components/ui/Input';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { toast } from 'sonner';
import { getErrorMessage } from '../lib/utils';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Calendar, Camera, CheckCircle, X, Upload, Users, Plus, School, Clock, ChevronRight, ChevronLeft, Image as ImageIcon, Copy, Archive } from 'lucide-react';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function SessionsPage() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedClassName, setSelectedClassName] = useState('');
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [session, setSession] = useState(null);
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [toyTypes, setToyTypes] = useState([]);
  const [memories, setMemories] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [popupData, setPopupData] = useState({ studentId: '', studentName: '', toyTypeId: '', toyTypeName: '', toyTypeIcon: '', toyName: '' });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState(null);
  const [caption, setCaption] = useState('');
  const [showCaptionModal, setShowCaptionModal] = useState(false);
  const [showNewSessionModal, setShowNewSessionModal] = useState(false);
  const [newSessionDate, setNewSessionDate] = useState('');
  const [confirm, setConfirm] = useState({ open: false, type: '', id: null });
  const [showArchive, setShowArchive] = useState(false);
  const canManage = user?.role !== 'viewer';

  const [calYear, setCalYear] = useState(new Date().getUTCFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getUTCMonth());

  useEffect(() => { loadClasses(); loadToyTypes(); }, []);

  useEffect(() => { if (selectedClass) loadSessions(selectedClass); }, [selectedClass]);

  useEffect(() => { if (selectedSessionId) loadSessionDetail(selectedSessionId); }, [selectedSessionId]);

  useEffect(() => { if (selectedClass && showArchive) loadArchiveSessions(); }, [showArchive, selectedClass]);

  const loadClasses = async () => { try { const res = await fetchClasses(); setClasses(res.data.classes); } catch { toast.error('Failed to load classes'); } };
  const loadToyTypes = async () => { try { const res = await fetchToyTypes(); setToyTypes(res.data.toyTypes); } catch { toast.error('Failed to load toy types'); } };
  const loadSessions = async (classId) => { try { const res = await fetchAllSessions(classId); setSessions(res.data.sessions); } catch { toast.error('Failed to load sessions'); } };
  const loadArchiveSessions = async () => { try { const res = await fetchSessionsByMonth(selectedClass, calYear, calMonth + 1); setSessions(res.data.sessions); } catch { toast.error('Failed to load sessions'); } };

  const loadSessionDetail = async (sessionId) => {
    try {
      const res = await fetchSession(selectedClass, '');
      const sessionData = sessions.find(s => s._id === sessionId);
      setSession(sessionData || res.data.session);
      loadAssignments(sessionId);
      loadStudents(selectedClass);
      loadMemories(sessionId);
    } catch {
      setSession(null); setAssignments([]); setMemories([]);
      loadStudents(selectedClass);
    }
  };

  const loadStudents = async (classId) => { try { const res = await fetchStudents(classId); setStudents(res.data.students); } catch { toast.error('Failed to load students'); } };
  const loadAssignments = async (sessionId) => { try { const res = await fetchAssignments(sessionId); setAssignments(res.data.assignments); } catch (err) { toast.error(getErrorMessage(err, 'Failed to load assignments')); } };
  const loadMemories = async (sessionId) => { try { const res = await fetchMemories(sessionId); setMemories(res.data.memories); } catch { toast.error('Failed to load memories'); } };

  const selectClass = (classId, className) => {
    setSelectedClass(classId);
    setSelectedClassName(className);
    setSelectedSessionId('');
    setSession(null);
    setAssignments([]);
    setStudents([]);
    setMemories([]);
    setShowArchive(false);
    const now = new Date();
    setCalYear(now.getUTCFullYear());
    setCalMonth(now.getUTCMonth());
  };

  const handleCreateSession = async () => {
    if (!selectedClass || !newSessionDate) return;
    const day = new Date(newSessionDate).getUTCDay();
    if (day !== 5) { toast.error('Please select a Friday!'); return; }
    setLoading(true);
    try {
      const res = await createSession({ classId: selectedClass, date: newSessionDate });
      toast.success('Session created successfully');
      setShowNewSessionModal(false);
      setNewSessionDate('');
      if (showArchive) loadArchiveSessions(); else loadSessions(selectedClass);
      setSelectedSessionId(res.data.session._id);
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to create session')); }
    finally { setLoading(false); }
  };

  const handleCopyPreviousSession = async () => {
    if (!selectedClass || sessions.length < 2) { toast.error('Need at least one previous session to copy from'); return; }
    const sorted = [...sessions].sort((a, b) => new Date(b.date) - new Date(a.date));
    const previous = sorted[0];
    setLoading(true);
    try {
      const assignmentsRes = await fetchAssignments(previous._id);
      const prevAssignments = assignmentsRes.data.assignments;
      const nextFriday = new Date();
      nextFriday.setUTCDate(nextFriday.getUTCDate() + ((5 - nextFriday.getUTCDay() + 7) % 7) || 7);
      const dateStr = nextFriday.toISOString().split('T')[0];
      const sessionRes = await createSession({ classId: selectedClass, date: dateStr, notes: `Copied from ${new Date(previous.date).toLocaleDateString('en-US', { timeZone: 'UTC' })}` });
      const newSessionId = sessionRes.data.session._id;
      for (const a of prevAssignments) {
        try {
          await createAssignment({ sessionId: newSessionId, studentId: a.studentId?._id || a.studentId, toyTypeId: a.toyTypeId?._id || a.toyTypeId, toyName: a.toyName || '' });
        } catch {}
      }
      toast.success(`Copied ${prevAssignments.length} assignments to new session`);
      if (showArchive) loadArchiveSessions(); else loadSessions(selectedClass);
      setSelectedSessionId(newSessionId);
    } catch { toast.error('Failed to copy session'); }
    finally { setLoading(false); }
  };

  const openAssignPopup = (student) => {
    setPopupData({ studentId: student._id, studentName: student.name, toyTypeId: '', toyTypeName: '', toyTypeIcon: '', toyName: '' });
    setShowPopup(true);
  };

  const handleToyTypeSelect = (toyType) => setPopupData({ ...popupData, toyTypeId: toyType._id, toyTypeName: toyType.name, toyTypeIcon: toyType.icon });

  const handleConfirmAssign = async () => {
    if (!popupData.toyTypeId) return;
    setLoading(true);
    try {
      await createAssignment({ sessionId: selectedSessionId, studentId: popupData.studentId, toyTypeId: popupData.toyTypeId, toyName: popupData.toyName });
      setShowPopup(false);
      loadAssignments(selectedSessionId);
    } catch { toast.error('Failed to assign toy'); } finally { setLoading(false); }
  };

  const handleReturn = async (assignmentId) => { try { await markReturned(assignmentId); loadAssignments(selectedSessionId); } catch { toast.error('Failed to mark as returned'); } };
  const handleDeleteAssignment = async (assignmentId) => { try { await deleteAssignment(assignmentId); loadAssignments(selectedSessionId); } catch { toast.error('Failed to delete assignment'); } };

  const getStudentAssignment = (studentId) => assignments.find((a) => a.studentId?._id === studentId || a.studentId === studentId);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result;
        setPendingPhoto(base64);
        setCaption('');
        setShowCaptionModal(true);
        setUploading(false);
      };
      reader.onerror = () => { toast.error('Failed to read file'); setUploading(false); };
      reader.readAsDataURL(file);
    } catch { toast.error('Failed to read file'); setUploading(false); }
  };

  const handleConfirmUpload = async () => {
    if (!pendingPhoto || !selectedSessionId) return;
    setUploading(true);
    try {
      const uploadRes = await API.post('/upload', { image: pendingPhoto });
      const imageUrl = uploadRes.data.url;
      await createMemory({ sessionId: selectedSessionId, classId: selectedClass, imageUrl, caption });
      setPendingPhoto(null); setCaption(''); setShowCaptionModal(false);
      loadMemories(selectedSessionId);
      toast.success('Photo uploaded');
    } catch { toast.error('Failed to upload photo'); } finally { setUploading(false); }
  };

  const handleDeleteMemory = async (id) => { try { await deleteMemory(id); loadMemories(selectedSessionId); } catch { toast.error('Failed to delete photo'); } };

  const getNextFridays = () => {
    const fridays = []; const today = new Date(); const current = new Date(today);
    current.setUTCDate(current.getUTCDate() - 28);
    for (let i = 0; i < 60; i++) { const d = new Date(current); d.setUTCDate(d.getUTCDate() + i); if (d.getUTCDay() === 5) fridays.push(d.toISOString().split('T')[0]); }
    return fridays;
  };

  const sessionDates = new Set(sessions.map(s => {
    const d = new Date(s.date);
    return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
  }));

  const buildCalendarGrid = () => {
    const firstDay = new Date(Date.UTC(calYear, calMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(calYear, calMonth + 1, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  };

  const getDaySession = (day) => {
    const key = `${calYear}-${calMonth}-${day}`;
    return sessions.find(s => {
      const d = new Date(s.date);
      return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}` === key;
    });
  };

  const navigateMonth = (delta) => {
    let m = calMonth + delta;
    let y = calYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setCalYear(y);
    setCalMonth(m);
    if (showArchive) {
      setTimeout(() => {
        fetchSessionsByMonth(selectedClass, y, m + 1).then(res => setSessions(res.data.sessions)).catch(() => {});
      }, 0);
    }
  };

  if (!selectedClass) {
    return (
      <div className="space-y-6">
        <PageHeader title="Sessions" description="Select a class to manage sessions and toy distribution" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <Card key={cls._id} className="p-5 hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer group" onClick={() => selectClass(cls._id, cls.name)}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary-hover rounded-xl flex items-center justify-center shadow-sm">
                  <School size={22} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-text-heading">{cls.name}</p>
                  <p className="text-xs text-text-muted">Click to manage sessions</p>
                </div>
                <ChevronRight size={18} className="text-text-muted group-hover:text-primary transition-colors" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title={selectedClassName} description="Manage sessions and toy distribution">
        <Button variant="secondary" size="sm" className="mt-2" onClick={() => { setSelectedClass(''); setSelectedClassName(''); setSelectedSessionId(''); setSession(null); }}>
          ← Back to Classes
        </Button>
      </PageHeader>

      {!selectedSessionId ? (
        <>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Button variant={!showArchive ? 'primary' : 'secondary'} size="sm" onClick={() => { setShowArchive(false); loadSessions(selectedClass); }}>
                <Calendar size={14} /> Current
              </Button>
              <Button variant={showArchive ? 'primary' : 'secondary'} size="sm" onClick={() => { setShowArchive(true); loadArchiveSessions(); }}>
                <Archive size={14} /> Archive
              </Button>
            </div>
            <div className="flex items-center gap-2">
              {canManage && sessions.length > 0 && (
                <Button size="sm" variant="secondary" onClick={handleCopyPreviousSession} loading={loading}>
                  <Copy size={14} /> {loading ? 'Copying...' : 'Copy Previous Session'}
                </Button>
              )}
              {canManage && user?.role !== 'volunteer' && (
                <Button size="sm" onClick={() => setShowNewSessionModal(true)}><Plus size={14} /> New Session</Button>
              )}
            </div>
          </div>

          {showArchive && (
            <div className="flex items-center gap-2 mb-2">
              <Button variant="ghost" size="sm" onClick={() => navigateMonth(-1)}><ChevronLeft size={16} /></Button>
              <span className="text-sm font-semibold text-text-heading min-w-[140px] text-center">{MONTHS[calMonth]} {calYear}</span>
              <Button variant="ghost" size="sm" onClick={() => navigateMonth(1)}><ChevronRight size={16} /></Button>
            </div>
          )}

          {!showArchive ? (
            sessions.length === 0 ? (
              <Card className="p-8 text-center">
                <Clock size={40} className="mx-auto mb-3 text-text-muted" strokeWidth={1.5} />
                <h3 className="font-semibold text-text-heading mb-1">No sessions yet</h3>
                <p className="text-sm text-text-muted mb-4">Create your first Friday session to start distributing toys.</p>
                {canManage && (
                  <Button onClick={() => setShowNewSessionModal(true)}><Plus size={14} /> Create Session</Button>
                )}
              </Card>
            ) : (
              <div className="space-y-3">
                {sessions.map((s) => {
                  const sessionDate = new Date(s.date);
                  const isActive = s._id === selectedSessionId;
                  return (
                    <Card
                      key={s._id}
                      className={`p-4 hover:shadow-md transition-all duration-200 cursor-pointer border-l-4 ${
                        isActive ? 'border-l-primary shadow-md' : 'border-l-transparent hover:border-l-primary/50'
                      }`}
                      onClick={() => setSelectedSessionId(s._id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center">
                            <Calendar size={20} className="text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-text-heading">
                              {sessionDate.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                            </p>
                            {s.notes && <p className="text-xs text-text-muted mt-0.5">{s.notes}</p>}
                          </div>
                        </div>
                        <ChevronRight size={18} className="text-text-muted" />
                      </div>
                    </Card>
                  );
                })}
              </div>
            )
          ) : (
            <Card className="overflow-hidden">
              <div className="grid grid-cols-7 border-b border-border">
                {DAYS.map(d => (
                  <div key={d} className="text-center text-xs font-semibold text-text-muted py-3 bg-page">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {buildCalendarGrid().map((day, i) => {
                  const hasSession = day ? sessionDates.has(`${calYear}-${calMonth}-${day}`) : false;
                  const daySession = day ? getDaySession(day) : null;
                  const isToday = day === new Date().getUTCDate() && calMonth === new Date().getUTCMonth() && calYear === new Date().getUTCFullYear();
                  return (
                    <div
                      key={i}
                      className={`min-h-[80px] p-2 border-b border-r border-border transition-colors ${
                        daySession ? 'cursor-pointer hover:bg-primary-light' : ''
                      } ${isToday ? 'bg-blue-50' : ''}`}
                      onClick={() => { if (daySession) setSelectedSessionId(daySession._id); }}
                    >
                      {day && (
                        <div className="flex flex-col h-full">
                          <span className={`text-xs font-medium mb-1 ${
                            isToday ? 'text-primary bg-primary-light w-6 h-6 rounded-full flex items-center justify-center' : 'text-text-muted'
                          }`}>{day}</span>
                          {hasSession && (
                            <div className="mt-auto">
                              <div className="w-full bg-primary/20 text-primary text-[10px] font-medium px-1.5 py-0.5 rounded truncate text-center">
                                Session
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => setSelectedSessionId('')}>← All Sessions</Button>
          </div>

          <Card>
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-text-heading">
                  {new Date(session?.date || selectedSessionId).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </h2>
                <p className="text-xs text-text-muted mt-0.5">{students.length} students</p>
              </div>
            </div>
            {students.length === 0 ? (
              <EmptyState icon={Users} title="No students in this class" message="Add students to this class from the Students page to assign toys during sessions." />
            ) : (
              <div className="divide-y divide-border">
                {students.map((student) => {
                  const assignment = getStudentAssignment(student._id);
                  return (
                    <div key={student._id} className="px-5 py-4 flex items-center justify-between hover:bg-page transition-colors">
                      <div className="flex items-center gap-3">
                        <Avatar name={student.name} />
                        <div>
                          <p className="text-sm font-medium text-text-heading">{student.name}</p>
                          <p className="text-xs text-text-muted">Roll: {student.rollNumber || 'N/A'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {assignment ? (
                          <>
                            <div className="flex items-center gap-1.5 bg-page px-3 py-1.5 rounded-lg border border-border">
                              <span>{assignment.toyTypeId?.icon || '🧸'}</span>
                              <span className="text-xs font-medium text-text-heading">{assignment.toyTypeId?.name || 'Toy'}</span>
                            </div>
                            {assignment.status === 'TAKEN' && canManage && (
                              <Button size="sm" variant="secondary" onClick={() => handleReturn(assignment._id)}>Mark Returned</Button>
                            )}
                            {assignment.status === 'RETURNED' && <Badge variant="RETURNED">Returned</Badge>}
                            {assignment.status === 'OVERDUE' && canManage && (
                              <Button size="sm" variant="danger" onClick={() => handleReturn(assignment._id)}>Mark Returned</Button>
                            )}
                            {canManage && user?.role !== 'volunteer' && (
                              <button onClick={() => setConfirm({ open: true, type: 'assignment', id: assignment._id })} className="p-1 text-text-muted hover:text-danger transition-colors cursor-pointer"><X size={16} /></button>
                            )}
                          </>
                        ) : canManage ? (
                          <Button size="sm" variant="secondary" onClick={() => openAssignPopup(student)}><Plus size={14} /> Assign Toy</Button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text-heading">Memories — {memories.length} photo{memories.length !== 1 ? 's' : ''}</h2>
              {canManage && (
                <label className="cursor-pointer">
                  <Button size="sm" disabled={uploading}><Camera size={14} /> {uploading ? 'Uploading...' : 'Upload Photo'}</Button>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              )}
            </div>
            {memories.length === 0 ? (
              <EmptyState icon={Camera} title="No photos yet" message="Capture memories from this session by uploading photos. Photos help track engagement and share moments." />
            ) : (
              <div className="p-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {memories.map((memory) => (
                  <div key={memory._id} className="relative group rounded-xl overflow-hidden border border-border shadow-sm">
                    <img src={memory.imageUrl} alt={memory.caption || 'Memory'} className="w-full h-40 object-cover" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                    {memory.caption && <p className="text-xs text-text-muted mt-1.5 text-center px-2 pb-2">{memory.caption}</p>}
                    {canManage && user?.role !== 'volunteer' && (
                      <button onClick={() => setConfirm({ open: true, type: 'memory', id: memory._id })} className="absolute top-2 right-2 bg-danger text-white w-7 h-7 rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow"><X size={14} /></button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}

      <Modal open={showNewSessionModal} onClose={() => { setShowNewSessionModal(false); setNewSessionDate(''); }} title="Create New Session">
        <p className="text-sm text-text-muted mb-4">Select a Friday to create a session for <strong>{selectedClassName}</strong></p>
        <select
          value={newSessionDate}
          onChange={(e) => setNewSessionDate(e.target.value)}
          className="w-full rounded-lg border border-border px-3 py-2 text-sm text-text-body outline-none focus:border-primary mb-4"
        >
          <option value="">-- Select Friday --</option>
          {getNextFridays().map((f) => (
            <option key={f} value={f}>
              {new Date(f).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </option>
          ))}
        </select>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => { setShowNewSessionModal(false); setNewSessionDate(''); }}>Cancel</Button>
          <Button className="flex-1" onClick={handleCreateSession} disabled={!newSessionDate || loading}>{loading ? 'Creating...' : 'Create Session'}</Button>
        </div>
      </Modal>

      <Modal open={showCaptionModal} onClose={() => { setShowCaptionModal(false); setPendingPhoto(null); }} title="Add Caption">
        {pendingPhoto && <img src={pendingPhoto} alt="Preview" className="w-full h-40 object-cover rounded-lg mb-4 border border-border" />}
        <Input placeholder="Caption (optional)..." value={caption} onChange={(e) => setCaption(e.target.value)} className="mb-4" />
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => { setShowCaptionModal(false); setPendingPhoto(null); }}>Cancel</Button>
          <Button className="flex-1" onClick={handleConfirmUpload} disabled={uploading}>{uploading ? 'Uploading...' : 'Upload'}</Button>
        </div>
      </Modal>

      <Modal open={showPopup} onClose={() => setShowPopup(false)} title={`Assign Toy to ${popupData.studentName}`}>
        <div className="mb-4">
          <label className="block text-xs font-medium text-text-heading mb-2">Select Toy Type</label>
          <div className="grid grid-cols-2 gap-2">
            {toyTypes.map((type) => (
              <button key={type._id} type="button" onClick={() => handleToyTypeSelect(type)}
                className={`flex items-center gap-2 p-3 rounded-lg border transition-all text-left cursor-pointer ${
                  popupData.toyTypeId === type._id ? 'border-primary bg-primary-light' : 'border-border hover:border-primary'
                }`}>
                <span className="text-lg">{type.icon}</span>
                <span className="text-xs font-medium text-text-heading">{type.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <Input label="Specific Toy Name (optional)" placeholder="e.g. Alphabet Puzzle" value={popupData.toyName} onChange={(e) => setPopupData({ ...popupData, toyName: e.target.value })} />
        </div>
        {popupData.toyTypeId && (
          <div className="bg-page rounded-lg p-4 mb-4 text-center border border-border">
            <p className="text-sm font-medium text-text-heading">{popupData.studentName} is taking {popupData.toyTypeIcon} {popupData.toyTypeName}{popupData.toyName ? ` (${popupData.toyName})` : ''}?</p>
          </div>
        )}
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setShowPopup(false)}>Cancel</Button>
          <Button className="flex-1" onClick={handleConfirmAssign} disabled={!popupData.toyTypeId || loading}>{loading ? 'Assigning...' : 'Yes, Assign'}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirm.open}
        title={confirm.type === 'assignment' ? 'Remove Assignment' : 'Delete Photo'}
        message={confirm.type === 'assignment' ? 'Remove this assignment?' : 'Delete this photo?'}
        onConfirm={async () => {
          setConfirm({ open: false, type: '', id: null });
          if (confirm.type === 'assignment') await handleDeleteAssignment(confirm.id);
          else await handleDeleteMemory(confirm.id);
        }}
        onCancel={() => setConfirm({ open: false, type: '', id: null })}
      />
    </div>
  );
}

export default SessionsPage;
