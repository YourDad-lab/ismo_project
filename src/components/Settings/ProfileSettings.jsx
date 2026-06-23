import { useState, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { User, Mail, Lock, CheckCircle2 } from 'lucide-react';

const ProfileSettings = () => {
  const {
    user,
    updateProfile,
    changePassword,
    profileLoading,
    passwordLoading,
    error,
  } = useContext(AppContext);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [profileSuccess, setProfileSuccess] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [localError, setLocalError] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setLocalError('');

    if (!name.trim() || !email.trim()) {
      setLocalError('Name and Email are required.');
      return;
    }

    await updateProfile(name, email);
    // If no context error was set, the update succeeded
    if (!error) {
      setProfileSuccess('Profile details updated successfully!');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setLocalError('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setLocalError('Please fill in all password fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setLocalError('New passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setLocalError('New password must be at least 6 characters.');
      return;
    }

    const result = await changePassword(newPassword);
    if (result?.success) {
      setPasswordSuccess('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  // Prefer local validation errors; fall back to context errors
  const displayError = localError || error || '';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

      {/* Profile Details Form */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft transition-colors duration-200">
        <h3 className="font-outfit text-sm font-bold text-slate-850 dark:text-white mb-4">
          Profile Information
        </h3>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          {profileSuccess && (
            <div className="p-3 bg-green-50 dark:bg-green-950/20 text-xs font-semibold text-success border border-green-100 dark:border-green-900/50 rounded-lg flex items-center gap-1.5 animate-fade-in">
              <CheckCircle2 size={14} />
              <span>{profileSuccess}</span>
            </div>
          )}

          {displayError && !passwordSuccess && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 text-xs font-semibold text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 rounded-lg animate-fade-in">
              {displayError}
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1">
              Full Name
            </label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <User size={15} />
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
                className="block w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-850 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all text-xs"
                placeholder="Full Name"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail size={15} />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                className="block w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-850 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all text-xs"
                placeholder="you@example.com"
              />
            </div>
          </div>

          {/* Update Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={profileLoading}
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-primary-indigo to-primary-purple rounded-xl hover:opacity-95 shadow transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {profileLoading ? 'Updating…' : 'Update Profile'}
            </button>
          </div>
        </form>
      </div>

      {/* Change Password Form */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft transition-colors duration-200">
        <h3 className="font-outfit text-sm font-bold text-slate-850 dark:text-white mb-4">
          Security Settings
        </h3>

        <form onSubmit={handleChangePassword} className="space-y-4">
          {passwordSuccess && (
            <div className="p-3 bg-green-50 dark:bg-green-950/20 text-xs font-semibold text-success border border-green-100 dark:border-green-900/50 rounded-lg flex items-center gap-1.5 animate-fade-in">
              <CheckCircle2 size={14} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {displayError && !profileSuccess && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 text-xs font-semibold text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 rounded-lg animate-fade-in">
              {displayError}
            </div>
          )}

          {/* Current Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1">
              Current Password
            </label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock size={15} />
              </div>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                className="block w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-850 dark:text-slate-100 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all text-xs"
                placeholder="Current password"
              />
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1">
              New Password
            </label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock size={15} />
              </div>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                className="block w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-850 dark:text-slate-100 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all text-xs"
                placeholder="New password"
              />
            </div>
          </div>

          {/* Confirm New Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1">
              Confirm New Password
            </label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock size={15} />
              </div>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                className="block w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-850 dark:text-slate-100 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all text-xs"
                placeholder="Confirm password"
              />
            </div>
          </div>

          {/* Change Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={passwordLoading}
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-primary-indigo to-primary-purple rounded-xl hover:opacity-95 shadow transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {passwordLoading ? 'Changing…' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};

export default ProfileSettings;
