import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Spinner } from './components/ui/Spinner';
import LandingPage from './pages/LandingPage';
import ClassesPage from './pages/ClassesPage';
import StudentsPage from './pages/StudentsPage';
import ToyTypesPage from './pages/ToyTypesPage';
import SessionsPage from './pages/SessionsPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import StudentProfilePage from './pages/StudentProfilePage';
import MemoriesPage from './pages/MemoriesPage';
import ReportsPage from './pages/ReportsPage';
import AdminRequestsPage from './pages/AdminRequestsPage';
import AuditLogPage from './pages/AuditLogPage';
import PrintPage from './pages/PrintPage';
import UserProfilePage from './pages/UserProfilePage';
import FeedbackPage from './pages/FeedbackPage';
import UsersManagementPage from './pages/UsersManagementPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner size="lg" />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function DashboardLayout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8" style={{ animation: 'fadeIn 0.2s ease-out' }}>
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) return <Spinner size="lg" />;

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/classes" element={<ClassesPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/students/:id" element={<StudentProfilePage />} />
          <Route path="/toy-types" element={<ToyTypesPage />} />
          <Route path="/sessions" element={<SessionsPage />} />
          <Route path="/memories" element={<MemoriesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/print" element={<PrintPage />} />
          <Route path="/admin-requests" element={<AdminRequestsPage />} />
          <Route path="/audit-log" element={<AuditLogPage />} />
          <Route path="/admin/users" element={<UsersManagementPage />} />
          <Route path="/profile" element={<UserProfilePage />} />
          <Route path="/profile/:id" element={<UserProfilePage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
