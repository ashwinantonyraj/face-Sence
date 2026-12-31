import { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Image as ImageIcon,
  Save,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, profile, isSupabaseConfigured, updateProfile } = useAuth();

  const [fullName, setFullName] = useState(
    profile?.full_name || user?.user_metadata?.full_name || 'FaceSense User'
  );
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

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

    if (!user) {
      setProfileMsg({
        type: 'success',
        text: 'Profile display name updated for this browser session (no Supabase login required).',
      });
      setTimeout(() => setProfileMsg(null), 3500);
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

  const displayEmail = profile?.email || user?.email || 'Direct access (no sign-in required)';
  const initials = (fullName || 'FS').trim().slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
          Profile
        </h2>
        <p className="mt-1 text-sm text-[#52607A]">
          Manage your display profile. Direct dashboard access is enabled with no login required.
        </p>
      </div>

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
            <h3 className="text-lg font-semibold text-[#172033]">{fullName || 'FaceSense User'}</h3>
            <p className="text-xs text-[#52607A]">{displayEmail}</p>
            <StatusBadge variant="green" dot>
              Camera Ready · No Login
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
                type="text"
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
    </div>
  );
}
