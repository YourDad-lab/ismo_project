import { useState, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { Eye, EyeOff, Lock, Mail, User, ShieldCheck, Zap, Layers } from 'lucide-react';

const Register = ({ onNavigateToLogin }) => {
  const { register, authLoading, error } = useContext(AppContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState('');

  /**
   * Map raw Supabase / server error strings to clean, professional messages.
   */
  const friendlyError = (raw) => {
    if (!raw) return '';
    const msg = raw.toLowerCase();
    if (msg.includes('email rate limit') || msg.includes('rate limit') || msg.includes('too many')) {
      return 'Too many sign-up attempts. Please wait a few minutes before trying again, or use a different email address.';
    }
    if (msg.includes('user already registered') || msg.includes('already been registered') || msg.includes('already exists')) {
      return 'An account with this email already exists. Try logging in instead.';
    }
    if (msg.includes('invalid email')) {
      return 'Please enter a valid email address.';
    }
    if (msg.includes('password') && msg.includes('weak')) {
      return 'Your password is too weak. Use at least 8 characters with a mix of letters and numbers.';
    }
    if (msg.includes('network') || msg.includes('fetch')) {
      return 'Network error. Please check your connection and try again.';
    }
    return raw;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError('');

    if (!name || !email || !password || !confirmPassword) {
      setFieldError('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setFieldError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setFieldError('Password must be at least 6 characters.');
      return;
    }

    await register(name, email, password);
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-900 transition-colors duration-200">
      {/* Left side - Register Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-indigo to-primary-purple flex items-center justify-center text-white font-bold text-xl shadow-md">
              PF
            </div>
            <span className="font-outfit font-bold text-2xl bg-gradient-to-r from-primary-indigo to-primary-purple bg-clip-text text-transparent">
              ProjectFlow
            </span>
          </div>

          <h2 className="font-outfit text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Create Account
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Sign up to get started with ProjectFlow today.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit} autoComplete="off">
            {(fieldError || error) && (
              <div className="p-3 bg-red-50 dark:bg-red-950/30 text-xs font-semibold text-danger border border-red-100 dark:border-red-900/50 rounded-lg animate-fade-in">
                {friendlyError(fieldError || error)}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Full Name
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="off"
                    name="pf-name"
                    className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/30 focus:border-primary-indigo transition-all sm:text-sm"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="off"
                    name="pf-reg-email"
                    className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/30 focus:border-primary-indigo transition-all sm:text-sm"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Password
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock size={18} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    name="pf-reg-password"
                    className="block w-full pl-10 pr-10 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/30 focus:border-primary-indigo transition-all sm:text-sm"
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock size={18} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    name="pf-reg-confirm"
                    className="block w-full pl-10 pr-10 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/30 focus:border-primary-indigo transition-all sm:text-sm"
                    placeholder="Verify your password"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-gradient-to-r from-primary-indigo to-primary-purple hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-indigo transition-all mt-6"
            >
              {authLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <button
              onClick={onNavigateToLogin}
              className="font-semibold text-primary-indigo hover:text-primary-purple transition-colors"
            >
              Login
            </button>
          </p>

          <p className="mt-12 text-center text-xs text-slate-400 dark:text-slate-500">
            &copy; 2026 ProjectFlow. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right side - Onboarding Illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-50 dark:bg-slate-950 items-center justify-center p-12 relative overflow-hidden border-l border-slate-100 dark:border-slate-800">
        {/* Abstract shapes */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-primary-indigo/5 rounded-full blur-2xl" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-primary-purple/5 rounded-full blur-2xl" />

        <div className="max-w-md w-full text-center relative z-10">
          {/* Main Visual: Register Onboarding flowchart vector */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-soft-lg mb-8 transition-colors duration-200">
            <svg viewBox="0 0 240 180" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Central nodes */}
              <circle cx="120" cy="90" r="32" fill="url(#grad)" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="4" />
              <path d="M 120 78 L 120 102 M 108 90 L 132 90" stroke="white" strokeWidth="3" strokeLinecap="round" />

              {/* Surrounding nodes */}
              <circle cx="45" cy="50" r="16" fill="white" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#E2E8F0" strokeWidth="1.5" />
              <path d="M 40 50 L 50 50" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
              
              <circle cx="195" cy="50" r="16" fill="white" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#E2E8F0" strokeWidth="1.5" />
              <path d="M 195 44 L 195 56 M 189 50 L 201 50" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />

              <circle cx="45" cy="130" r="16" fill="white" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#E2E8F0" strokeWidth="1.5" />
              <circle cx="45" cy="130" r="4" fill="#22C55E" />

              <circle cx="195" cy="130" r="16" fill="white" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#E2E8F0" strokeWidth="1.5" />
              <rect x="189" y="125" width="12" height="10" rx="2" fill="#F59E0B" />

              {/* Connectors */}
              <path d="M 61 60 L 92 78" stroke="#EEF2F6" className="dark:stroke-slate-800" strokeWidth="2" strokeDasharray="3 3" />
              <path d="M 179 60 L 148 78" stroke="#EEF2F6" className="dark:stroke-slate-800" strokeWidth="2" strokeDasharray="3 3" />
              <path d="M 61 120 L 92 102" stroke="#EEF2F6" className="dark:stroke-slate-800" strokeWidth="2" strokeDasharray="3 3" />
              <path d="M 179 120 L 148 102" stroke="#EEF2F6" className="dark:stroke-slate-800" strokeWidth="2" strokeDasharray="3 3" />

              <defs>
                <linearGradient id="grad" x1="88" y1="58" x2="152" y2="122" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6366F1" />
                  <stop offset="1" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <h3 className="font-outfit text-2xl font-bold text-slate-800 dark:text-white">
            Kickstart your workspace
          </h3>
          <p className="mt-2 text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">
            Bring your projects, tasks, and team members into a unified workspace. Gain access to premium tracking features, Gantt visualizations, and dashboard summaries.
          </p>

          <div className="mt-8 flex justify-center gap-6 text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <ShieldCheck size={14} className="text-success" />
              <span>Enterprise Grade Security</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Zap size={14} className="text-warning" />
              <span>Instant Workspace Sync</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Layers size={14} className="text-primary-indigo" />
              <span>Infinite Projects</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
