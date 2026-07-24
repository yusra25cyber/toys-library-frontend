import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API, { fetchProfile } from '../services/api';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { Avatar, avatarStyles, avatarStyleNames } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { StatCard } from '../components/ui/StatCard';
import { toast } from 'sonner';
import { getErrorMessage } from '../lib/utils';
import { Shuffle, Camera, User, Mail, Shield, Quote, BookOpen, School, Activity, Sparkles, ArrowLeft, Save, Info, Lock, Eye, EyeOff } from 'lucide-react';

const styleNames = [...avatarStyleNames];

function UserProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const isOwnProfile = !id || id === authUser?._id;
  const profileId = isOwnProfile ? authUser?._id : id;

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({});
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const canEdit = isOwnProfile || authUser?.role === 'admin';

  const [form, setForm] = useState({
    name: '', nickname: '', about: '', status: '', funFact: '', avatar: '', avatarStyle: '',
  });

  const [passwordModal, setPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPasswordFields, setShowPasswordFields] = useState({ current: false, new: false, confirm: false });
  const [savingPassword, setSavingPassword] = useState(false);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef();

  useEffect(() => {
    document.title = isOwnProfile ? 'My Profile | Toy Library' : 'Profile | Toy Library';
    if (profileId) loadProfile();
  }, [profileId]);

  const loadProfile = async () => {
    try {
      if (isOwnProfile) {
        const res = await fetchProfile();
        setProfile(res.data.user);
        setStats(res.data.stats || {});
        setRecentActivity(res.data.recentActivity || []);
      } else {
        const res = await API.get(`/users/${profileId}`);
        setProfile(res.data.user);
      }
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to load profile')); }
    finally { setLoading(false); }
  };

  const startEditing = () => {
    setForm({
      name: profile?.name || '',
      nickname: profile?.nickname || '',
      about: profile?.about || '',
      status: profile?.status || '',
      funFact: profile?.funFact || '',
      avatar: profile?.avatar || '',
      avatarStyle: profile?.avatarStyle || '',
    });
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        nickname: form.nickname,
        about: form.about,
        status: form.status,
        funFact: form.funFact,
        avatarStyle: form.avatarStyle,
      };
      if (form.avatar && form.avatar !== profile?.avatar) {
        payload.avatar = form.avatar;
      }

      const endpoint = isOwnProfile ? '/users/me' : `/users/${profileId}`;
      const res = await API.put(endpoint, payload);
      setProfile(res.data.user);
      if (isOwnProfile) setStats(res.data.stats || stats);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to update profile')); }
    finally { setSaving(false); }
  };

  const rerollAvatar = () => {
    const current = form.avatarStyle || profile?.avatarStyle || '';
    const idx = styleNames.indexOf(current);
    const next = styleNames[(idx + 1) % styleNames.length];
    setForm({ ...form, avatarStyle: next });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result;
        const res = await API.post('/upload', { image: base64 });
        const url = res.data.url;
        const payload = { avatar: url };
        const updated = await API.put('/users/me', payload);
        setProfile(updated.data.user);
        setForm(prev => ({ ...prev, avatar: url }));
        toast.success('Profile picture updated!');
        setUploadingAvatar(false);
      };
      reader.readAsDataURL(file);
    } catch { toast.error('Failed to upload image'); setUploadingAvatar(false); }
  };

  const handleChangePassword = async () => {
    if (!passwordForm.currentPassword) { toast.error('Current password is required'); return; }
    if (passwordForm.newPassword.length < 6) { toast.error('New password must be at least 6 characters'); return; }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setSavingPassword(true);
    try {
      await API.put('/users/me', {
        currentPassword: passwordForm.currentPassword,
        password: passwordForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPasswordModal(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to change password')); }
    finally { setSavingPassword(false); }
  };

  if (loading) return (
    <div className="space-y-6">
      <Skeleton className="h-5 w-32 rounded-md" />
      <Skeleton className="h-44 rounded-xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
    </div>
  );

  if (!profile) {
    return (
      <div className="text-center py-16">
        <p className="text-text-muted">User not found.</p>
        <Link to="/dashboard" className="text-primary font-medium mt-4 inline-block no-underline hover:underline">Back to Home</Link>
      </div>
    );
  }

  const displayName = profile.nickname || profile.name;
  const avatarStyle = form.avatarStyle || profile.avatarStyle || '';

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="text-sm text-text-muted hover:text-primary transition-colors no-underline inline-flex items-center gap-1 bg-transparent border-none cursor-pointer">
        <ArrowLeft size={14} /> Back
      </button>

      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="relative group shrink-0">
            <Avatar src={profile.avatar} name={profile.name} seed={profile._id} style={avatarStyle || undefined} size="3xl" shape="circle" />
            {isOwnProfile && (
              <>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary-hover transition-colors shadow-md cursor-pointer"
                  title="Change profile picture"
                  disabled={uploadingAvatar}
                >
                  <Camera size={14} />
                </button>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" ref={fileInputRef} />
              </>
            )}
            {editing && (
              <div className="absolute -top-1 -left-1">
                <button
                  onClick={rerollAvatar}
                  className="w-7 h-7 bg-surface-alt text-text-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-white transition-colors shadow-md cursor-pointer border border-border"
                  title="Change avatar style"
                >
                  <Shuffle size={12} />
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
              <h1 className="text-xl font-bold text-text-heading">{displayName}</h1>
              <Badge variant={profile.role}>{profile.role}</Badge>
            </div>
            <p className="text-sm text-text-muted flex items-center justify-center sm:justify-start gap-1">
              <Mail size={14} /> {profile.email}
            </p>
            {profile.nickname && profile.nickname !== profile.name && (
              <p className="text-xs text-text-muted mt-0.5">
                aka <span className="italic">{profile.nickname}</span>
              </p>
            )}
            {profile.status && (
              <p className="text-sm text-primary mt-2 italic flex items-center justify-center sm:justify-start gap-1">
                <Quote size={14} /> "{profile.status}"
              </p>
            )}
            {profile.about && (
              <p className="text-sm text-text-body mt-2">{profile.about}</p>
            )}
            {profile.funFact && (
              <p className="text-xs text-primary mt-1.5 flex items-center gap-1 justify-center sm:justify-start">
                <Sparkles size={12} /> {profile.funFact}
              </p>
            )}
          </div>

          {!editing && canEdit && (
            <div className="flex flex-col gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={startEditing}>
                Edit Profile
              </Button>
              {isOwnProfile && (
                <Button variant="ghost" size="sm" onClick={() => setPasswordModal(true)}>
                  <Lock size={14} /> Change Password
                </Button>
              )}
            </div>
          )}
        </div>

        {editing && (
          <div className="mt-6 pt-6 border-t border-border space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input label="Nickname" value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} placeholder="What should we call you?" />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-heading">About</label>
              <textarea
                value={form.about}
                onChange={(e) => setForm({ ...form, about: e.target.value })}
                placeholder="Tell us about yourself..."
                rows={2}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all placeholder:text-text-muted resize-none"
              />
            </div>

            <Input label="Status / Quote" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} placeholder="Something fun or inspiring..." />

            <Input label="Fun Fact" value={form.funFact} onChange={(e) => setForm({ ...form, funFact: e.target.value })} placeholder="A fun fact about yourself..." />

            <div className="flex gap-2 justify-end pt-2">
              <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              <Button onClick={handleSave} loading={saving}><Save size={16} /> Save Changes</Button>
            </div>
          </div>
        )}
      </Card>

      <Modal open={passwordModal} onClose={() => { setPasswordModal(false); setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); setShowPasswordFields({ current: false, new: false, confirm: false }); }} title="Change Password">
        <div className="space-y-4">
          <Input
            label="Current Password"
            type={showPasswordFields.current ? 'text' : 'password'}
            value={passwordForm.currentPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
            suffix={
              <button type="button" onClick={() => setShowPasswordFields({ ...showPasswordFields, current: !showPasswordFields.current })} className="text-text-muted hover:text-text-heading transition-colors cursor-pointer p-1" tabIndex={-1}>
                {showPasswordFields.current ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
          />
          <Input
            label="New Password"
            type={showPasswordFields.new ? 'text' : 'password'}
            value={passwordForm.newPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            suffix={
              <button type="button" onClick={() => setShowPasswordFields({ ...showPasswordFields, new: !showPasswordFields.new })} className="text-text-muted hover:text-text-heading transition-colors cursor-pointer p-1" tabIndex={-1}>
                {showPasswordFields.new ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
          />
          <Input
            label="Confirm Password"
            type={showPasswordFields.confirm ? 'text' : 'password'}
            value={passwordForm.confirmPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
            suffix={
              <button type="button" onClick={() => setShowPasswordFields({ ...showPasswordFields, confirm: !showPasswordFields.confirm })} className="text-text-muted hover:text-text-heading transition-colors cursor-pointer p-1" tabIndex={-1}>
                {showPasswordFields.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
          />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => { setPasswordModal(false); setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); setShowPasswordFields({ current: false, new: false, confirm: false }); }}>Cancel</Button>
            <Button className="flex-1" onClick={handleChangePassword} loading={savingPassword}>Change Password</Button>
          </div>
        </div>
      </Modal>

      {isOwnProfile && Object.keys(stats).length > 0 && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.classCount !== undefined && <StatCard value={stats.classCount} label="Classes" accent="primary" icon={School} />}
            {stats.userCount !== undefined && <StatCard value={stats.userCount} label="Users" accent="info" icon={User} />}
            {stats.studentCount !== undefined && <StatCard value={stats.studentCount} label="Students" accent="success" icon={User} />}
            {stats.sessionCount !== undefined && <StatCard value={stats.sessionCount} label="Sessions" accent="warning" icon={BookOpen} />}
            {stats.memoryCount !== undefined && <StatCard value={stats.memoryCount} label="Memories" accent="primary" icon={Sparkles} />}
          </div>

          {profile.classIds?.length > 0 && (
            <Card className="p-5">
              <h2 className="text-sm font-semibold text-text-heading mb-3 flex items-center gap-2">
                <School size={16} className="text-primary" /> My Classes
              </h2>
              <div className="flex flex-wrap gap-2">
                {profile.classIds.map((c) => (
                  <Link key={c._id} to={`/classes`} className="no-underline">
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-light text-primary text-sm font-medium rounded-lg hover:bg-primary/20 transition-colors">
                      {c.name}
                    </span>
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {recentActivity.length > 0 && (
            <Card>
              <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                <Activity size={16} className="text-text-muted" />
                <h2 className="text-sm font-semibold text-text-heading">Recent Activity</h2>
              </div>
              <div className="divide-y divide-border">
                {recentActivity.map((a) => (
                  <div key={a._id} className="px-5 py-3 text-sm text-text-body flex items-center gap-3">
                    <span className="text-xs text-text-muted shrink-0 w-16">{new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    <span className="text-xs font-medium capitalize px-1.5 py-0.5 rounded bg-page shrink-0">{a.action}</span>
                    <span className="truncate">{a.description || `${a.action} ${a.resource}`}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

export default UserProfilePage;
