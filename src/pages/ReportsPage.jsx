import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchReport } from '../services/api';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { toast } from 'sonner';
import { BookOpen, CheckCircle, AlertTriangle, TrendingUp, Trophy, BarChart3, BookMarked, ArrowLeft } from 'lucide-react';

function ReportsPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { document.title = 'Reports | Toy Library'; loadReport(); }, []);

  const loadReport = async () => {
    try { const res = await fetchReport(); setData(res.data); }
    catch { toast.error('Failed to load report'); } finally { setLoading(false); }
  };

  if (loading) return (
    <div className="space-y-6">
      <Skeleton className="h-20 w-full rounded-xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
      </div>
      <Skeleton className="h-72 rounded-xl" />
    </div>
  );
  if (!data) return <EmptyState icon={BarChart3} title="No data" message="Could not load report." />;

  const { topBorrowers, topToyTypes, classStats, overall } = data;

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Borrowing statistics and insights" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard value={overall.totalAssignments} label="Total Distributed" accent="primary" icon={BookOpen} />
        <StatCard value={overall.totalReturned} label="Returned" accent="success" icon={CheckCircle} />
        <StatCard value={overall.totalOverdue} label="Overdue" accent="danger" icon={AlertTriangle} />
        <StatCard value={`${overall.returnRate}%`} label="Return Rate" accent="warning" icon={TrendingUp} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <div className="px-5 py-4 border-b border-border flex items-center gap-2">
            <Trophy size={16} className="text-warning" />
            <h2 className="text-sm font-semibold text-text-heading">Top Borrowers</h2>
          </div>
          {topBorrowers.length === 0 ? (
            <EmptyState icon={Trophy} title="No data yet" message="Borrowing data will appear here once students start checking out toys during sessions." />
          ) : (
            <div className="divide-y divide-border">
              {topBorrowers.map((item, index) => (
                <div key={index} className="px-5 py-4 flex items-center justify-between hover:bg-primary-light/20 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                      index === 0 ? 'bg-primary-light text-primary' :
                      index === 1 ? 'bg-warning-light text-warning' :
                      index === 2 ? 'bg-danger-light text-danger' : 'bg-surface-alt text-text-muted'
                    }`}>{index + 1}</div>
                    <div>
                      <Link to={`/students/${item.student._id}`} className="text-sm font-medium text-text-heading hover:text-primary no-underline">{item.student.name}</Link>
                      <p className="text-xs text-text-muted">{item.className}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-text-heading">{item.count}</p>
                    <p className="text-xs text-text-muted">{item.returned} returned &bull; {item.overdue} overdue</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="px-5 py-4 border-b border-border flex items-center gap-2">
            <BarChart3 size={16} className="text-primary" />
            <h2 className="text-sm font-semibold text-text-heading">Most Popular Toys</h2>
          </div>
          {topToyTypes.length === 0 ? (
            <EmptyState icon={BarChart3} title="No data yet" message="Toy popularity data will appear once toys are assigned to students in sessions." />
          ) : (
            <div className="divide-y divide-border">
              {topToyTypes.map((item, index) => {
                const maxCount = topToyTypes[0].count;
                const percentage = Math.round((item.count / maxCount) * 100);
                return (
                  <div key={index} className="px-5 py-4 hover:bg-primary-light/20 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{item.toyType.icon}</span>
                        <span className="text-sm font-medium text-text-heading">{item.toyType.name}</span>
                      </div>
                      <span className="text-sm font-bold text-text-heading">{item.count}</span>
                    </div>
                    <div className="w-full bg-page rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <BookMarked size={16} className="text-secondary" />
          <h2 className="text-sm font-semibold text-text-heading">Class-wise Distribution</h2>
        </div>
        {classStats.length === 0 ? (
          <EmptyState icon={BookMarked} title="No data yet" message="Class-wise distribution data will appear once sessions and assignments are created." />
        ) : (
          <div className="divide-y divide-border">
            {classStats.map((cls, index) => {
              const returnRate = cls.total > 0 ? Math.round((cls.returned / cls.total) * 100) : 0;
              return (
                <div key={index} className="px-5 py-4 flex items-center justify-between hover:bg-primary-light/20 transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar name={cls.name} />
                    <div>
                      <p className="text-sm font-medium text-text-heading">{cls.name}</p>
                      <p className="text-xs text-text-muted">{cls.total} total &bull; {cls.returned} returned &bull; {cls.overdue} overdue</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-base font-bold ${returnRate >= 80 ? 'text-success' : returnRate >= 50 ? 'text-warning' : 'text-danger'}`}>{returnRate}%</p>
                    <p className="text-xs text-text-muted">return rate</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

export default ReportsPage;
