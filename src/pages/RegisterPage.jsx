import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerViewer, requestAdmin, registerVolunteer } from '../services/api';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { toast } from 'sonner';
import { validate, rules } from '../lib/utils';
import { Eye, EyeOff } from 'lucide-react';

function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('choose');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validations = {
    name: [rules.required('Name is required')],
    email: [rules.required('Email is required'), rules.email()],
    password: [rules.required('Password is required'), rules.minLength(6)],
  };

  const handleViewerRegister = async (e) => {
    e.preventDefault();
    const fieldErrors = validate(validations, form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;
    setLoading(true);
    try {
      await registerViewer(form);
      navigate('/verify-email', { state: { email: form.email } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not register');
    } finally {
      setLoading(false);
    }
  };

  const handleVolunteerRegister = async (e) => {
    e.preventDefault();
    const fieldErrors = validate(validations, form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;
    setLoading(true);
    try {
      await registerVolunteer(form);
      toast.success('Request submitted! You will receive an email when approved.');
      setForm({ name: '', email: '', password: '' });
      setErrors({});
      setStep('choose');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit request');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminRequest = async (e) => {
    e.preventDefault();
    const fieldErrors = validate(validations, form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;
    setLoading(true);
    try {
      await requestAdmin(form);
      toast.success('Request submitted! You will receive an email when approved.');
      setForm({ name: '', email: '', password: '' });
      setErrors({});
      setStep('choose');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="bg-surface rounded-xl shadow-sm border border-border p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold text-text-heading">Join Toys Library</h1>
          <p className="text-sm text-text-muted mt-1">Choose how you want to join</p>
        </div>

        {step === 'choose' && (
          <div className="space-y-3">
            <button onClick={() => setStep('viewer')} className="w-full bg-surface border border-border rounded-xl p-4 text-left hover:border-primary transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-light rounded-lg flex items-center justify-center text-sm font-bold text-primary">V</div>
                <div>
                  <h3 className="font-semibold text-sm text-text-heading">Register as Viewer</h3>
                  <p className="text-xs text-text-muted mt-0.5">View all activities. Cannot edit or create records.</p>
                </div>
              </div>
            </button>

            <button onClick={() => setStep('volunteer')} className="w-full bg-surface border border-border rounded-xl p-4 text-left hover:border-primary transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-info-light rounded-lg flex items-center justify-center text-sm font-bold text-info">V</div>
                <div>
                  <h3 className="font-semibold text-sm text-text-heading">Register as Volunteer</h3>
                  <p className="text-xs text-text-muted mt-0.5">Help with toy distribution. Requires admin approval.</p>
                </div>
              </div>
            </button>

            <button onClick={() => setStep('admin')} className="w-full bg-surface border border-border rounded-xl p-4 text-left hover:border-primary transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-success-light rounded-lg flex items-center justify-center text-sm font-bold text-success">A</div>
                <div>
                  <h3 className="font-semibold text-sm text-text-heading">Request Admin Access</h3>
                  <p className="text-xs text-text-muted mt-0.5">Full access. Requires approval from the admin.</p>
                </div>
              </div>
            </button>

            <p className="text-center text-sm text-text-muted pt-2">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-medium no-underline hover:underline">Sign In</Link>
            </p>
          </div>
        )}

        {step === 'viewer' && (
          <div>
            <button onClick={() => setStep('choose')} className="text-sm text-text-muted mb-6 hover:text-primary font-medium cursor-pointer">Back</button>
            <h2 className="text-base font-semibold text-text-heading mb-6">Register as Viewer</h2>
            <form onSubmit={handleViewerRegister} className="space-y-4" noValidate>
              <Input placeholder="Your name" value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors((prev) => ({ ...prev, name: '' })); }} error={errors.name} />
              <Input type="email" placeholder="Your email" value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors((prev) => ({ ...prev, email: '' })); }} error={errors.email} />
              <Input type={showPassword ? 'text' : 'password'} placeholder="Password (min 6 characters)" value={form.password} onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors((prev) => ({ ...prev, password: '' })); }} error={errors.password} suffix={
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-text-muted hover:text-text-heading transition-colors cursor-pointer p-1" tabIndex={-1}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              } />
              <Button type="submit" className="w-full" loading={loading}>Send Verification Code</Button>
            </form>
          </div>
        )}

        {step === 'volunteer' && (
          <div>
            <button onClick={() => setStep('choose')} className="text-sm text-text-muted mb-6 hover:text-primary font-medium cursor-pointer">Back</button>
            <h2 className="text-base font-semibold text-text-heading mb-2">Register as Volunteer</h2>
            <p className="text-xs text-text-muted mb-6">Your request will be sent to the admin for approval. You will receive an email once approved.</p>
            <form onSubmit={handleVolunteerRegister} className="space-y-4" noValidate>
              <Input placeholder="Your name" value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors((prev) => ({ ...prev, name: '' })); }} error={errors.name} />
              <Input type="email" placeholder="Your email" value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors((prev) => ({ ...prev, email: '' })); }} error={errors.email} />
              <Input type={showPassword ? 'text' : 'password'} placeholder="Password (min 6 characters)" value={form.password} onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors((prev) => ({ ...prev, password: '' })); }} error={errors.password} suffix={
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-text-muted hover:text-text-heading transition-colors cursor-pointer p-1" tabIndex={-1}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              } />
              <Button type="submit" className="w-full" loading={loading}>Submit Request</Button>
            </form>
          </div>
        )}

        {step === 'admin' && (
          <div>
            <button onClick={() => setStep('choose')} className="text-sm text-text-muted mb-6 hover:text-primary font-medium cursor-pointer">Back</button>
            <h2 className="text-base font-semibold text-text-heading mb-2">Request Admin Access</h2>
            <p className="text-xs text-text-muted mb-6">Your request will be sent to the admin for approval. You will receive an email once approved.</p>
            <form onSubmit={handleAdminRequest} className="space-y-4" noValidate>
              <Input placeholder="Your name" value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors((prev) => ({ ...prev, name: '' })); }} error={errors.name} />
              <Input type="email" placeholder="Your email" value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors((prev) => ({ ...prev, email: '' })); }} error={errors.email} />
              <Input type={showPassword ? 'text' : 'password'} placeholder="Password (min 6 characters)" value={form.password} onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors((prev) => ({ ...prev, password: '' })); }} error={errors.password} suffix={
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-text-muted hover:text-text-heading transition-colors cursor-pointer p-1" tabIndex={-1}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              } />
              <Button type="submit" className="w-full" loading={loading}>Submit Request</Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default RegisterPage;
