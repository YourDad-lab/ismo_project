import { useContext, useState, useRef, useEffect } from 'react';
import { AppContext } from '../../context/AppContext';
import { Search, Bell, ChevronDown, User, Settings, LogOut } from 'lucide-react';

const TopNavbar = () => {
  const { 
    searchQuery, 
    setSearchQuery, 
    user, 
    logout, 
    setActiveTab, 
    activities,
    setSelectedProjectId
  } = useContext(AppContext);

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleProfileClick = () => {
    setActiveTab('settings');
    setSelectedProjectId(null);
    setShowProfileMenu(false);
  };

  /**
   * Format a UTC ISO timestamp into a human-readable relative time string.
   */
  const formatRelativeTime = (isoString) => {
    if (!isoString) return '';
    // eslint-disable-next-line react-hooks/purity
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    return `${diffDays}d ago`;
  };

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 fixed top-0 right-0 left-64 z-20 flex items-center justify-between px-8 transition-colors duration-200">
      
      {/* Global Search Bar */}
      <div className="w-96 max-w-lg">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your tasks and projects..."
            className="block w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all text-sm"
          />
        </div>
      </div>

      {/* Right Side Options */}
      <div className="flex items-center gap-4">
        
        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all relative border border-transparent hover:border-slate-100 dark:hover:border-slate-800"
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-danger border-2 border-white dark:border-slate-900 pulse-green" style={{ animationName: 'none', backgroundColor: '#EF4444' }} />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-soft-lg py-3 z-50 animate-fade-in text-sm transition-colors duration-200">
              <div className="px-4 pb-2 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
                <span className="font-bold text-slate-800 dark:text-white">Recent Activities</span>
                <span className="text-xs text-primary-indigo font-medium cursor-pointer hover:underline">Mark all read</span>
              </div>
              <div className="max-h-64 overflow-y-auto px-1 py-1">
                {activities.length > 0 ? (
                  activities.map((act) => (
                    <div 
                      key={act.id} 
                      className="px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl transition-colors cursor-pointer flex gap-2.5 items-start"
                    >
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                        act.type === 'project' ? 'bg-primary-indigo' :
                        act.type === 'task' ? 'bg-primary-purple' :
                        act.type === 'status' ? 'bg-success' : 'bg-warning'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-tight">
                          {act.message}
                        </p>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase mt-1 block">
                          {formatRelativeTime(act.created_at)}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 dark:text-slate-500 text-xs py-6 text-center">No recent activities.</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-slate-200 dark:bg-slate-800" />

        {/* User Profile dropdown */}
        {user && (
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all border border-transparent hover:border-slate-100 dark:hover:border-slate-800"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                style={{ background: 'linear-gradient(135deg, #6366F1, #7C3AED)' }}
              >
                {user.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U'}
              </div>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 hidden sm:inline">
                {user.name}
              </span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-soft-lg py-2 z-50 animate-fade-in text-sm transition-colors duration-200">
                <div className="px-4 py-2 border-b border-slate-50 dark:border-slate-800">
                  <p className="font-bold text-slate-800 dark:text-white truncate">{user.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                </div>

                <div className="p-1">
                  <button
                    onClick={handleProfileClick}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors text-left"
                  >
                    <User size={16} />
                    <span>My Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('settings');
                      setSelectedProjectId(null);
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors text-left"
                  >
                    <Settings size={16} />
                    <span>Account Settings</span>
                  </button>
                </div>

                <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />

                <div className="p-1">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-danger hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors text-left font-semibold"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </header>
  );
};

export default TopNavbar;
