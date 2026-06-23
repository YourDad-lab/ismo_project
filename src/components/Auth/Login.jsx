import { useState, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { Eye, EyeOff, Lock, Mail, Activity, Target, Compass } from 'lucide-react';

const Login = ({ onNavigateToRegister }) => {
  const { login, authLoading, error: contextError } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!email || !password) {
      setLocalError('Please fill in all fields.');
      return;
    }

    await login(email, password);
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-900 transition-colors duration-200">
      {/* Left side - Login Form */}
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
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Sign in to access your projects and tasks.
          </p>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit} autoComplete="off">
            {(localError || contextError) && (
              <div className="p-3 bg-red-50 dark:bg-red-950/30 text-xs font-semibold text-danger border border-red-100 dark:border-red-900/50 rounded-lg animate-fade-in">
                {localError || contextError}
              </div>
            )}

            <div className="space-y-4">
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
                    name="pf-email"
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
                    name="pf-password"
                    className="block w-full pl-10 pr-10 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/30 focus:border-primary-indigo transition-all sm:text-sm"
                    placeholder="Enter your password"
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
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-primary-indigo focus:ring-primary-indigo/30 h-4 w-4 bg-slate-50 dark:bg-slate-900"
                />
                <span className="text-slate-600 dark:text-slate-400 select-none">Remember me</span>
              </label>
              <a href="#" className="font-semibold text-primary-indigo hover:text-primary-purple transition-colors">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-gradient-to-r from-primary-indigo to-primary-purple hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-indigo transition-all"
            >
              {authLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                'Login'
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Don't have an account?{' '}
            <button
              onClick={onNavigateToRegister}
              className="font-semibold text-primary-indigo hover:text-primary-purple transition-colors"
            >
              Sign up
            </button>
          </p>

          <p className="mt-16 text-center text-xs text-slate-400 dark:text-slate-500">
            &copy; 2026 ProjectFlow. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right side - Onboarding / Illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-50 dark:bg-slate-950 items-center justify-center p-12 relative overflow-hidden border-l border-slate-100 dark:border-slate-800">
        {/* Abstract decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-indigo/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-purple/10 rounded-full blur-3xl" />

        <div className="max-w-md w-full text-center relative z-10">
          {/* Main Visual: SVG Canvas Grid representing Dashboard Project Planning */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-soft-lg mb-8 transition-colors duration-200">
            <svg viewBox="0 0 240 180" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Kanban columns */}
              <rect x="10" y="20" width="65" height="140" rx="8" fill="rgba(99, 102, 241, 0.04)" stroke="rgba(99, 102, 241, 0.08)" strokeWidth="1.5" />
              <rect x="85" y="20" width="65" height="140" rx="8" fill="rgba(99, 102, 241, 0.04)" stroke="rgba(99, 102, 241, 0.08)" strokeWidth="1.5" />
              <rect x="160" y="20" width="65" height="140" rx="8" fill="rgba(99, 102, 241, 0.04)" stroke="rgba(99, 102, 241, 0.08)" strokeWidth="1.5" />

              {/* Kanban cards - Column 1 */}
              <rect x="15" y="30" width="55" height="30" rx="6" fill="#F8FAFC" className="dark:fill-slate-800" stroke="rgba(0,0,0,0.05)" />
              <line x1="22" y1="40" x2="50" y2="40" stroke="#E2E8F0" strokeWidth="3" className="dark:stroke-slate-700" strokeLinecap="round" />
              <line x1="22" y1="48" x2="38" y2="48" stroke="#E2E8F0" strokeWidth="3" className="dark:stroke-slate-700" strokeLinecap="round" />
              <circle cx="58" cy="48" r="4" fill="#6366F1" />

              {/* Kanban cards - Column 2 */}
              <rect x="90" y="30" width="55" height="38" rx="6" fill="white" className="dark:fill-slate-800" stroke="#EEF2F6" strokeWidth="1.5" style={{ boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }} />
              <line x1="97" y1="40" x2="135" y2="40" stroke="#CBD5E1" strokeWidth="3" className="dark:stroke-slate-600" strokeLinecap="round" />
              <line x1="97" y1="48" x2="115" y2="48" stroke="#CBD5E1" strokeWidth="3" className="dark:stroke-slate-600" strokeLinecap="round" />
              <rect x="97" y="56" width="22" height="6" rx="3" fill="#22C55E" fillOpacity="0.2" />
              <circle cx="102" cy="59" r="1.5" fill="#22C55E" />

              {/* Kanban cards - Column 3 */}
              <rect x="165" y="30" width="55" height="30" rx="6" fill="#EEF2F6" className="dark:fill-slate-800/40" />
              <line x1="172" y1="40" x2="200" y2="40" stroke="#94A3B8" strokeWidth="3" strokeDasharray="3 3" />
              <line x1="172" y1="48" x2="190" y2="48" stroke="#94A3B8" strokeWidth="3" strokeDasharray="3 3" />

              {/* Flow Arrows/Connectors */}
              <path d="M 73 45 L 82 45" stroke="#7C3AED" strokeWidth="1.5" strokeDasharray="3 3" strokeLinecap="round" />
              <path d="M 148 49 L 157 49" stroke="#22C55E" strokeWidth="1.5" strokeDasharray="3 3" strokeLinecap="round" />
              
              {/* Task Completed Indicator Overlay */}
              <rect x="100" y="85" width="120" height="40" rx="8" fill="white" className="dark:fill-slate-800" stroke="rgba(0,0,0,0.06)" style={{ filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.05))' }} />
              <circle cx="120" cy="105" r="10" fill="#22C55E" fillOpacity="0.15" />
              <path d="M 117 105 L 119 107 L 123 103" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="138" y1="101" x2="200" y2="101" stroke="#334155" strokeWidth="3.5" className="dark:stroke-slate-200" strokeLinecap="round" />
              <line x1="138" y1="109" x2="175" y2="109" stroke="#94A3B8" strokeWidth="2.5" className="dark:stroke-slate-500" strokeLinecap="round" />
            </svg>
          </div>

          <h3 className="font-outfit text-2xl font-bold text-slate-800 dark:text-white">
            Streamline your team workflows
          </h3>
          <p className="mt-2 text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">
            Manage, track, and optimize your project lifecycles with high-fidelity Kanban boards, automated productivity tracking, and visual timelines.
          </p>

          {/* Sparking mini highlights */}
          <div className="mt-8 flex justify-center gap-4 text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Activity size={14} className="text-primary-indigo" />
              <span>Real-time Analytics</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Target size={14} className="text-primary-purple" />
              <span>Goal Tracking</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Compass size={14} className="text-success" />
              <span>Agile Roadmaps</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
