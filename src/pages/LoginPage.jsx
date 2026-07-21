import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { validate, rules } from '../lib/utils';
import { Eye, EyeOff } from 'lucide-react';

function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (location.state?.message) toast.success(location.state.message);
  }, []);

  const validations = {
    email: [rules.required('Email is required'), rules.email()],
    password: [rules.required('Password is required')],
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate(validations, form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="bg-surface rounded-xl shadow-sm border border-border p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold text-text-heading">Toys Library</h1>
          <p className="text-sm text-text-muted mt-1">Sign in to manage your toy library</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input label="Email" type="email" placeholder="your@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
          <div>
            <Input label="Password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} suffix={
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-text-muted hover:text-text-heading transition-colors cursor-pointer p-1" tabIndex={-1}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            } />
            <div className="text-right mt-1">
              <Link to="/forgot-password" className="text-xs text-primary hover:underline no-underline">Forgot Password?</Link>
            </div>
          </div>
          <Button type="submit" className="w-full" loading={loading}>Sign In</Button>
        </form>

        <p className="text-center text-sm text-text-muted mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary font-medium no-underline hover:underline">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
