import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { verifyEmail } from '../services/api';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { toast } from 'sonner';

function VerifyEmailPage() {
  const location = useLocation();
  const email = location.state?.email || '';
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await verifyEmail({ email, code });
      localStorage.setItem('token', res.data.token);
      window.location.href = '/';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="bg-surface rounded-xl shadow-sm border border-border p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-xl font-bold text-text-heading">Check Your Email</h1>
          <p className="text-sm text-text-muted mt-2">We sent a 6-digit code to:</p>
          <p className="font-medium text-primary mt-1">{email}</p>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <Input
            placeholder="Enter 6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={6}
            required
            className="text-center text-lg font-bold tracking-widest"
          />
          <Button type="submit" className="w-full" loading={loading || code.length !== 6}>Verify Email</Button>
        </form>

        <p className="text-center text-xs text-text-muted mt-6">
          Code expires in 10 minutes. Didn't receive it? Check your spam folder.
        </p>
      </div>
    </div>
  );
}

export default VerifyEmailPage;
