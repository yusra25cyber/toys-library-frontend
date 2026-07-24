import { useState, useEffect, useRef } from 'react';
import { fetchClasses, fetchAllSessions, fetchSessionSummary, fetchOverdue } from '../services/api';
import jsPDF from 'jspdf';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { toast } from 'sonner';
import { Printer, FileDown } from 'lucide-react';

function PrintPage() {
  const [classes, setClasses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSession, setSelectedSession] = useState('');
  const [summary, setSummary] = useState(null);
  const [overdue, setOverdue] = useState([]);
  const [activeTab, setActiveTab] = useState('session');
  const [loading, setLoading] = useState(false);
  const printRef = useRef();

  useEffect(() => { document.title = 'Print | Toy Library'; loadClasses(); loadOverdue(); }, []);
  useEffect(() => { if (selectedClass) loadSessions(selectedClass); }, [selectedClass]);
  useEffect(() => { if (selectedSession) loadSummary(selectedSession); }, [selectedSession]);

  const loadClasses = async () => { try { const res = await fetchClasses(); setClasses(res.data.classes); } catch { toast.error('Failed to load classes'); } };
  const loadSessions = async (classId) => { try { const res = await fetchAllSessions(classId); setSessions(res.data.sessions); } catch { toast.error('Failed to load sessions'); } };
  const loadSummary = async (sessionId) => { setLoading(true); try { const res = await fetchSessionSummary(sessionId); setSummary(res.data); } catch { toast.error('Failed to load session summary'); } finally { setLoading(false); } };
  const loadOverdue = async () => { try { const res = await fetchOverdue(); setOverdue(res.data.overdue); } catch { toast.error('Failed to load overdue items'); } };

  const handlePrint = () => window.print();

  const handleExportPDF = () => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    let y = 15;

    pdf.setFontSize(18);
    pdf.setTextColor(15, 23, 42);
    pdf.text('Toys Library', 14, y);
    y += 10;

    if (activeTab === 'session' && summary) {
      pdf.setFontSize(13);
      pdf.text(`Session Report — ${summary.session.classId?.name}`, 14, y);
      y += 7;
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139);
      pdf.text(new Date(summary.session.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), 14, y);
      y += 7;
      pdf.text(`Total assignments: ${summary.assignments.length}`, 14, y);
      y += 10;

      pdf.setFontSize(9);
      pdf.setTextColor(15, 23, 42);
      pdf.setFillColor(241, 245, 249);
      pdf.rect(14, y - 4, pageWidth - 28, 8, 'F');
      pdf.text('#', 16, y); pdf.text('Student', 25, y); pdf.text('Roll', 75, y); pdf.text('Toy Type', 95, y); pdf.text('Toy Name', 130, y); pdf.text('Status', 170, y);
      y += 6;

      summary.assignments.forEach((a, i) => {
        if (y > 270) { pdf.addPage(); y = 15; }
        if (i % 2 === 0) { pdf.setFillColor(248, 250, 252); pdf.rect(14, y - 4, pageWidth - 28, 7, 'F'); }
        pdf.setFontSize(8);
        pdf.setTextColor(15, 23, 42);
        pdf.text(String(i + 1), 16, y);
        pdf.text((a.studentId?.name || 'Unknown').substring(0, 20), 25, y);
        pdf.text((a.studentId?.rollNumber || 'N/A').substring(0, 10), 75, y);
        pdf.text((a.toyTypeId?.name || '\u2014').substring(0, 15), 95, y);
        pdf.text((a.toyName || '\u2014').substring(0, 15), 130, y);
        if (a.status === 'RETURNED') pdf.setTextColor(5, 150, 105);
        else if (a.status === 'OVERDUE') pdf.setTextColor(220, 38, 38);
        else pdf.setTextColor(79, 70, 229);
        pdf.text(a.status, 170, y);
        pdf.setTextColor(15, 23, 42);
        y += 7;
      });
    } else if (activeTab === 'overdue') {
      pdf.setFontSize(13);
      pdf.setTextColor(220, 38, 38);
      pdf.text('Defaulters List', 14, y);
      y += 7;
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`Generated: ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`, 14, y);
      y += 7;
      pdf.text(`Total overdue: ${overdue.length}`, 14, y);
      y += 10;

      pdf.setFontSize(9);
      pdf.setTextColor(15, 23, 42);
      pdf.setFillColor(254, 226, 226);
      pdf.rect(14, y - 4, pageWidth - 28, 8, 'F');
      pdf.text('#', 16, y); pdf.text('Student', 25, y); pdf.text('Class', 75, y); pdf.text('Toy', 115, y); pdf.text('Since', 150, y); pdf.text('Days', 175, y);
      y += 6;

      overdue.forEach((item, i) => {
        if (y > 270) { pdf.addPage(); y = 15; }
        const days = Math.floor((new Date() - new Date(item.dateAssigned)) / (1000 * 60 * 60 * 24));
        if (i % 2 === 0) { pdf.setFillColor(255, 255, 255); pdf.rect(14, y - 4, pageWidth - 28, 7, 'F'); }
        pdf.setFontSize(8);
        pdf.setTextColor(15, 23, 42);
        pdf.text(String(i + 1), 16, y);
        pdf.text((item.studentId?.name || 'Unknown').substring(0, 20), 25, y);
        pdf.text((item.sessionId?.classId?.name || 'Unknown').substring(0, 15), 75, y);
        pdf.text((item.toyTypeId?.name || '\u2014').substring(0, 15), 115, y);
        pdf.text(new Date(item.dateAssigned).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), 150, y);
        pdf.setTextColor(220, 38, 38);
        pdf.text(`${days}d`, 175, y);
        pdf.setTextColor(15, 23, 42);
        y += 7;
      });
    }

    pdf.setFontSize(8);
    pdf.setTextColor(148, 163, 184);
    pdf.text(`Toys Library — Generated ${new Date().toLocaleString()}`, 14, pdf.internal.pageSize.getHeight() - 10);
    pdf.save(`toys-library-${activeTab}-${Date.now()}.pdf`);
  };

  return (
    <div>
      <div className="space-y-6 print:hidden">
        <PageHeader title="Print & Export" description="Print session lists or export as PDF" />

        <div className="flex gap-3">
          <Button variant={activeTab === 'session' ? 'primary' : 'secondary'} onClick={() => setActiveTab('session')}>Session List</Button>
          <Button variant={activeTab === 'overdue' ? 'primary' : 'secondary'} onClick={() => setActiveTab('overdue')}>Defaulters List</Button>
        </div>

        {activeTab === 'session' && (
          <Card className="p-5">
            <div className="flex gap-4 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <Select label="Class" value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setSelectedSession(''); setSummary(null); }}
                  options={[{ value: '', label: '-- Select Class --' }, ...classes.map((c) => ({ value: c._id, label: c.name }))]} />
              </div>
              {sessions.length > 0 && (
                <div className="flex-1 min-w-[200px]">
                  <Select label="Session (Friday)" value={selectedSession} onChange={(e) => setSelectedSession(e.target.value)}
                    options={[{ value: '', label: '-- Select Session --' }, ...sessions.map((s) => ({ value: s._id, label: new Date(s.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) }))]} />
                </div>
              )}
            </div>
          </Card>
        )}

        {(summary || activeTab === 'overdue') && (
          <div className="flex gap-3">
            <Button onClick={handlePrint}><Printer size={14} /> Print</Button>
            <Button variant="secondary" onClick={handleExportPDF}><FileDown size={14} /> Export PDF</Button>
          </div>
        )}
      </div>

      <div ref={printRef} className="mt-6">
        {loading && <Spinner size="md" />}

        {activeTab === 'session' && summary && !loading && (
          <Card>
            <div className="px-5 py-4 border-b border-border">
              <h2 className="text-base font-bold text-text-heading">Toys Library — Session Report</h2>
              <p className="text-sm text-text-muted mt-1">{summary.session.classId?.name} — {new Date(summary.session.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
              <p className="text-xs text-text-muted mt-0.5">Total assignments: {summary.assignments.length}</p>
            </div>
            {summary.assignments.length === 0 ? (
              <div className="p-8 text-center"><p className="text-text-muted">No assignments in this session.</p></div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-primary-light/30">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">#</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Student</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Roll</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Toy Type</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Toy Name</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Status</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Returned On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {summary.assignments.map((a, i) => (
                    <tr key={a._id} className="hover:bg-primary-light/20">
                      <td className="px-5 py-3 text-text-muted">{i + 1}</td>
                      <td className="px-5 py-3 font-medium text-text-heading">{a.studentId?.name || 'Unknown'}</td>
                      <td className="px-5 py-3 text-text-muted">{a.studentId?.rollNumber || 'N/A'}</td>
                      <td className="px-5 py-3 text-text-muted">{a.toyTypeId?.icon} {a.toyTypeId?.name}</td>
                      <td className="px-5 py-3 text-text-muted">{a.toyName || '\u2014'}</td>
                      <td className="px-5 py-3"><Badge variant={a.status}>{a.status}</Badge></td>
                      <td className="px-5 py-3 text-text-muted">{a.dateReturned ? new Date(a.dateReturned).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '\u2014'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        )}

        {activeTab === 'overdue' && (
          <Card>
            <div className="px-5 py-4 border-b border-border">
              <h2 className="text-base font-bold text-text-heading">Defaulters List</h2>
              <p className="text-sm text-text-muted mt-1">Generated on {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
              <p className="text-xs text-text-muted mt-0.5">Total overdue: {overdue.length}</p>
            </div>
            {overdue.length === 0 ? (
              <div className="p-8 text-center"><p className="text-text-muted">No defaulters! All toys returned.</p></div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-danger-light">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">#</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Student</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Class</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Toy</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Since</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-secondary uppercase">Days Overdue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {overdue.map((item, i) => {
                    const days = Math.floor((new Date() - new Date(item.dateAssigned)) / (1000 * 60 * 60 * 24));
                    return (
                      <tr key={item._id} className="hover:bg-danger-light/30">
                        <td className="px-5 py-3 text-text-muted">{i + 1}</td>
                        <td className="px-5 py-3 font-medium text-text-heading">{item.studentId?.name || 'Unknown'}</td>
                        <td className="px-5 py-3 text-text-muted">{item.sessionId?.classId?.name || 'Unknown'}</td>
                        <td className="px-5 py-3 text-text-muted">{item.toyTypeId?.icon} {item.toyTypeId?.name}</td>
                        <td className="px-5 py-3 font-medium text-danger">{new Date(item.dateAssigned).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                        <td className="px-5 py-3 font-bold text-danger">{days} days</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}

export default PrintPage;
