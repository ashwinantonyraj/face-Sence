import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Image as ImageIcon,
  Save,
  Lock,
  LogOut,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, updateProfile, updatePassword, signOut } = useAuth();

  const [fullName, setFullName] = useState(
    profile?.full_name || user?.user_metadata?.full_name || ''
  );
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState(null);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteInfoMsg, setDeleteInfoMsg] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setAvatarUrl(profile.avatar_url || '');
    } else if (user) {
      setFullName(user.user_metadata?.full_name || '');
    }
  }, [profile, user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    if (fullName.trim().length < 2) {
      setProfileMsg({ type: 'error', text: 'Full name must be at least 2 characters.' });
      return;
    }

    setSavingProfile(true);
    const { error } = await updateProfile({
      fullName: fullName.trim(),
      avatarUrl: avatarUrl.trim() || null,
    });
    setSavingProfile(false);

    if (error) {
      setProfileMsg({ type: 'error', text: error.message });
    } else {
      setProfileMsg({ type: 'success', text: 'Profile updated in Supabase public.profiles.' });
    }
    setTimeout(() => setProfileMsg(null), 3500);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setSavingPassword(true);
    const { error } = await updatePassword(newPassword);
    setSavingPassword(false);

    if (error) {
      setPasswordMsg({ type: 'error', text: error.message });
    } else {
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
    }
    setTimeout(() => setPasswordMsg(null), 3500);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const displayEmail = profile?.email || user?.email || '';
  const initials = (fullName || displayEmail || 'FS').trim().slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
          Profile & Account Settings
        </h2>
        <p className="mt-1 text-sm text-[#52607A]">
          Manage your Supabase profile, password, and session securely.
        </p>
      </div>

      {/* Profile Info Card */}
      <Card className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-100">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName || 'User avatar'}
              className="h-16 w-16 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white flex items-center justify-center text-xl font-bold shrink-0">
              {initials}
            </div>
          )}
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-[#172033]">{fullName || 'User'}</h3>
            <p className="text-xs text-[#52607A]">{displayEmail}</p>
            <StatusBadge variant="green" dot>
              Authenticated (Supabase)
            </StatusBadge>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="text-xs font-semibold text-[#172033] flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-400" />
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-email" className="text-xs font-semibold text-[#172033] flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={displayEmail}
                disabled
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-xl text-[#52607A]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-avatar" className="text-xs font-semibold text-[#172033] flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5 text-slate-400" />
              Avatar URL (optional)
            </label>
            <input
              id="profile-avatar"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.png"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB]"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            {profileMsg ? (
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  profileMsg.type === 'error' ? 'text-red-700' : 'text-emerald-700'
                }`}
              >
                {profileMsg.type === 'error' ? (
                  <AlertCircle className="h-4 w-4" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {profileMsg.text}
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </Card>

      {/* Change Password Card */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-[#172033]">
          <Lock className="h-5 w-5 text-[#2563EB]" />
          Change Password
        </div>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (8+ chars)"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB]"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB]"
            />
          </div>

          <div className="flex items-center justify-between">
            {passwordMsg ? (
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  passwordMsg.type === 'error' ? 'text-red-700' : 'text-emerald-700'
                }`}
              >
                {passwordMsg.type === 'error' ? (
                  <AlertCircle className="h-4 w-4" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {passwordMsg.text}
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={savingPassword}
              className="px-4 py-2 text-sm font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 disabled:opacity-60 rounded-xl cursor-pointer"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </Card>

      {/* Session & Account Controls */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#172033]">Account Actions</h3>
            <p className="text-xs text-[#52607A]">
              Permanent auth account deletion requires a secure server-side Edge Function (never done with a publishable key in browser code).
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#172033] bg-white hover:bg-[#F8FAFC] border border-slate-200 rounded-xl cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log Out
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteDialog(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Request Account Deletion
            </button>
          </div>
        </div>

        {deleteInfoMsg && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            {deleteInfoMsg}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={showDeleteDialog}
        title="Account deletion requires server-side endpoint"
        message="For security, Supabase does not allow browser clients with a publishable key to delete auth.users rows directly. Click Acknowledge to see the setup requirement or delete your saved sessions from Analysis History."
        confirmLabel="Acknowledge"
        onConfirm={() => {
          setShowDeleteDialog(false);
          setDeleteInfoMsg(
            'To enable full self-service account deletion, deploy a Supabase Edge Function that validates the user JWT and calls supabase.auth.admin.deleteUser(user.id) server-side (never expose service_role in React).'
          );
        }}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
