import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchClasses, fetchOverdue, fetchDashboardAnalytics } from '../services/api';
import API from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, LineChart, Line } from 'recharts';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { toast } from 'sonner';
import { getErrorMessage } from '../lib/utils';
import { BookOpen, Users, Puzzle, AlertTriangle, Calendar, UserPlus, School, Sparkles, Quote, Heart, TrendingUp, BarChart3, RefreshCw, Clock } from 'lucide-react';

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalClasses: 0, totalStudents: 0, totalToyTypes: 0, totalOverdue: 0,
  });
  const [analytics, setAnalytics] = useState(null);
  const [overdue, setOverdue] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [popup, setPopup] = useState(null);
  const [popupData, setPopupData] = useState(null);
  const [popupLoading, setPopupLoading] = useState(false);

  useEffect(() => { document.title = 'Dashboard | Toy Library'; loadDashboard(); }, []);

  const loadDashboard = async () => {
    try {
      const [classesRes, toyTypesRes, overdueRes, usersRes, analyticsRes] = await Promise.all([
        API.get('/classes'), API.get('/toy-types'), fetchOverdue(),
        API.get('/users'), fetchDashboardAnalytics(),
      ]);
      let totalStudents = 0;
      for (const cls of classesRes.data.classes) {
        const studentsRes = await API.get(`/students?classId=${cls._id}`);
        totalStudents += studentsRes.data.students.length;
      }
      setStats({
        totalClasses: classesRes.data.classes.length,
        totalStudents,
        totalToyTypes: toyTypesRes.data.toyTypes.length,
        totalOverdue: overdueRes.data.overdue.length,
      });
      setAnalytics(analyticsRes.data);
      setOverdue(overdueRes.data.overdue);
      setStaff(usersRes.data.users.filter(u => u.role === 'volunteer' || u.role === 'incharge'));
      setLastUpdated(new Date());
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to load dashboard')); }
    finally { setLoading(false); }
  };

  const openPopup = async (person) => {
    setPopup(person);
    setPopupData(null);
    setPopupLoading(true);
    try {
      const classIds = person.classIds?.map(c => c._id || c) || [];
      const [studentsRes, teachersRes] = await Promise.all([
        Promise.all(classIds.map(cid => API.get(`/students?classId=${cid}`).then(r => r.data.students))),
        API.get('/users'),
      ]);
      const students = studentsRes.flat();
      const allTeachers = teachersRes.data.users.filter(
        u => (u.role === 'volunteer' || u.role === 'incharge') && u._id !== person._id
      );
      const sameClassTeachers = allTeachers.filter(t =>
        t.classIds?.some(tc => classIds.includes(tc._id || tc))
      );
      setPopupData({ students, sameClassTeachers });
    } catch (err) { toast.error('Failed to load details'); }
    finally { setPopupLoading(false); }
  };

  const formatMonthKey = (key) => {
    const parts = key.split('-');
    if (parts.length === 2) return `${monthNames[parseInt(parts[1]) - 1]} ${parts[0].slice(2)}`;
    return key;
  };

  if (loading) return (
    <div className="space-y-6">
      <Skeleton className="h-12 w-full rounded-xl" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
      <Skeleton className="h-80 rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
      </div>
    </div>
  );

  const UserCard = ({ person, onClick }) => (
    <button
      onClick={() => onClick(person)}
      className="w-full text-left bg-surface rounded-xl border border-border p-4 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
    >
      <div className="flex items-start gap-3">
        <Avatar src={person.avatar} name={person.name} seed={person._id} size="lg" shape="circle" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-text-heading">{person.nickname || person.name}</span>
            <Badge variant="volunteer">{person.role}</Badge>
          </div>
          {person.nickname && person.nickname !== person.name && (
            <p className="text-xs text-text-muted">{person.name}</p>
          )}
          {person.classIds?.length > 0 && (
            <p className="text-xs text-primary mt-1">
              {person.classIds.map(c => c.name || c).join(', ')}
            </p>
          )}
          {person.about && (
            <p className="text-xs text-text-body mt-1 line-clamp-2">{person.about}</p>
          )}
          {person.status && (
            <p className="text-xs text-text-muted italic mt-1 flex items-center gap-1">
              <Quote size={11} />{person.status}
            </p>
          )}
        </div>
      </div>
    </button>
  );

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome back, ${user?.name?.split(' ')[0] || 'there'}!`} description="Here's what's happening in your toy library today.">
        {lastUpdated && (
          <div className="flex items-center gap-1.5 text-xs text-text-muted mt-1">
            <Clock size={12} />
            <span>Last updated: {lastUpdated.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
          </div>
        )}
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/classes" className="no-underline animate-fadeIn animate-delay-1">
          <StatCard value={stats.totalClasses} label="Classes" accent="primary" icon={School} />
        </Link>
        <Link to="/students" className="no-underline animate-fadeIn animate-delay-2">
          <StatCard value={stats.totalStudents} label="Students" accent="success" icon={Users} />
        </Link>
        <Link to="/toy-types" className="no-underline animate-fadeIn animate-delay-3">
          <StatCard value={stats.totalToyTypes} label="Toy Types" accent="warning" icon={Puzzle} />
        </Link>
        <Link to="/reports" className="no-underline animate-fadeIn animate-delay-4">
          <StatCard value={stats.totalOverdue} label="Overdue" accent={stats.totalOverdue > 0 ? 'danger' : 'primary'} icon={AlertTriangle} />
        </Link>
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="animate-fadeIn animate-delay-1"><StatCard value={analytics.returnRate !== undefined ? `${analytics.returnRate}%` : '-'} label="Return Rate" accent="success" icon={TrendingUp} /></div>
            <div className="animate-fadeIn animate-delay-2"><StatCard value={analytics.totalSessions} label="Sessions" accent="info" icon={Calendar} /></div>
            <div className="animate-fadeIn animate-delay-3"><StatCard value={analytics.activeStudents} label="Active Students" accent="primary" icon={Users} /></div>
            <div className="animate-fadeIn animate-delay-4"><StatCard value={analytics.activeClasses} label="Active Classes" accent="warning" icon={School} /></div>
          </div>

          {analytics.monthlyTrends && analytics.monthlyTrends.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                  <BarChart3 size={16} className="text-primary" />
                  <h2 className="text-sm font-semibold text-text-heading">Monthly Borrowing Trend</h2>
                </div>
                <div className="p-5">
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={analytics.monthlyTrends.map(d => ({ ...d, month: formatMonthKey(d.month) }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="borrowed" name="Borrowed" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="returned" name="Returned" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card>
                <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                  <TrendingUp size={16} className="text-danger" />
                  <h2 className="text-sm font-semibold text-text-heading">Monthly Overdue Trend</h2>
                </div>
                <div className="p-5">
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={analytics.monthlyTrends.map(d => ({ ...d, month: formatMonthKey(d.month) }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="overdue" name="Overdue" stroke="var(--color-danger)" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="borrowed" name="Borrowed" stroke="var(--color-primary)" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {analytics.popularCategories && analytics.popularCategories.length > 0 && (
                <Card className="lg:col-span-2">
                  <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                    <Puzzle size={16} className="text-warning" />
                    <h2 className="text-sm font-semibold text-text-heading">Most Borrowed Toy Categories</h2>
                  </div>
                  <div className="p-5">
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={analytics.popularCategories} layout="vertical" margin={{ left: 40 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={100} />
                        <Tooltip />
                        <Bar dataKey="count" name="Times Borrowed" fill="var(--color-warning)" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}
            </div>
          )}
        </>
      )}

      {user?.role !== 'viewer' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/sessions" className="no-underline">
            <Card className="p-5 border-primary/20 hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="w-9 h-9 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center mb-3">
                <Calendar size={18} className="text-primary" />
              </div>
              <h3 className="font-semibold text-sm text-text-heading">Start Session</h3>
              <p className="text-xs text-text-muted mt-1">Distribute toys for this Friday</p>
            </Card>
          </Link>
          <Link to="/students" className="no-underline">
            <Card className="p-5 border-success/20 hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="w-9 h-9 bg-gradient-to-br from-success/20 to-success/10 rounded-lg flex items-center justify-center mb-3">
                <UserPlus size={18} className="text-success" />
              </div>
              <h3 className="font-semibold text-sm text-text-heading">Manage Students</h3>
              <p className="text-xs text-text-muted mt-1">Add or edit student records</p>
            </Card>
          </Link>
          <Link to="/toy-types" className="no-underline">
            <Card className="p-5 border-warning/20 hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="w-9 h-9 bg-gradient-to-br from-warning/20 to-warning/10 rounded-lg flex items-center justify-center mb-3">
                <Sparkles size={18} className="text-warning" />
              </div>
              <h3 className="font-semibold text-sm text-text-heading">Toy Types</h3>
              <p className="text-xs text-text-muted mt-1">Add new toy categories</p>
            </Card>
          </Link>
        </div>
      )}

      {staff.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Heart size={18} className="text-info" />
            <h2 className="text-base font-semibold text-text-heading">Staff ({staff.length})</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {staff.map(s => <UserCard key={s._id} person={s} onClick={openPopup} />)}
          </div>
        </div>
      )}

      <Card>
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-heading">Defaulters — Unreturned Toys</h2>
          <span className="text-xs font-medium text-danger bg-danger-light px-2.5 py-1 rounded-full">{overdue.length} pending</span>
        </div>
        {overdue.length === 0 ? (
          <EmptyState icon={AlertTriangle} title="All clear!" message="All toys have been returned. No defaulters." />
        ) : (
          <div className="divide-y divide-border">
            {overdue.map((item) => (
              <div key={item._id} className="px-5 py-4 flex items-center justify-between hover:bg-primary-light/20 transition-colors">
                <div className="flex items-center gap-3">
                  <Avatar name={item.studentId?.name} />
                  <div>
                    <p className="text-sm font-medium text-text-heading">{item.studentId?.name || 'Unknown'}</p>
                    <p className="text-xs text-text-muted">{item.sessionId?.classId?.name || 'Unknown Class'} — {item.toyTypeId?.name || 'Toy'}</p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-3">
                  <span className="text-xs text-text-muted">Since {new Date(item.dateAssigned).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  <Badge variant="TAKEN">TAKEN</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {popup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setPopup(null)}>
          <div
            className="bg-surface rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4 shrink-0">
              <div className="flex items-center gap-3">
                <Avatar src={popup.avatar} name={popup.name} seed={popup._id} size="md" shape="circle" />
                <div>
                  <h2 className="text-base font-semibold text-text-heading">{popup.nickname || popup.name}</h2>
                  <p className="text-xs text-text-muted capitalize">{popup.role}</p>
                </div>
              </div>
              <button onClick={() => setPopup(null)} className="text-text-muted hover:text-text-body transition-colors cursor-pointer">
                <span className="text-lg">&times;</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {popupLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Skeleton className="h-32 w-full rounded-xl" />
                </div>
              ) : popupData ? (
                <>
                  <div>
                    <h3 className="text-sm font-semibold text-text-heading mb-3 flex items-center gap-2">
                      <Users size={16} className="text-success" /> Students ({popupData.students.length})
                    </h3>
                    {popupData.students.length === 0 ? (
                      <p className="text-xs text-text-muted py-2">No students assigned.</p>
                    ) : (
                      <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                        {popupData.students.map(s => (
                          <div key={s._id} className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-page transition-colors">
                              <Avatar name={s.name} size="sm" shape="circle" />
                              <span className="text-sm text-text-body">{s.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-text-heading mb-3 flex items-center gap-2">
                      <School size={16} className="text-primary" /> Teachers & Volunteers
                    </h3>
                    {popupData.sameClassTeachers.length === 0 ? (
                      <p className="text-xs text-text-muted py-2">No other staff in these classes.</p>
                    ) : (
                      <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                        {popupData.sameClassTeachers.map(t => (
                          <div key={t._id} className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-page transition-colors">
                            <Link to={`/profile/${t._id}`} className="no-underline flex items-center gap-2">
                              <Avatar src={t.avatar} name={t.name} seed={t._id} size="sm" shape="circle" />
                              <div>
                                <span className="text-sm text-text-body font-medium">{t.nickname || t.name}</span>
                                <span className="text-xs text-text-muted ml-1.5 lowercase">({t.role})</span>
                              </div>
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
