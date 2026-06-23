import { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Settings, 
  LogOut, 
  Sun, 
  Moon 
} from 'lucide-react';

const Sidebar = () => {
  const { 
    activeTab, 
    setActiveTab, 
    darkMode, 
    setDarkMode, 
    logout, 
    user,
    setSelectedProjectId
  } = useContext(AppContext);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId !== 'projects') {
      setSelectedProjectId(null); // Clear selected project when navigating away from project sub-views
    }
  };

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-30 transition-colors duration-200">
      {/* Brand Logo Header */}
      <div className="h-16 px-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-indigo to-primary-purple flex items-center justify-center text-white font-bold text-base shadow">
          PF
        </div>
        <span className="font-outfit font-bold text-lg bg-gradient-to-r from-primary-indigo to-primary-purple bg-clip-text text-transparent">
          ProjectFlow
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 group relative ${
                isActive
                  ? 'bg-gradient-to-r from-primary-indigo/10 to-primary-purple/10 text-primary-indigo dark:text-primary-indigo'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-950 dark:hover:text-slate-200'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-primary-indigo' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'} />
              <span>{item.label}</span>
              
              {/* Active Indicator line */}
              {isActive && (
                <div className="absolute right-0 top-1/4 bottom-1/4 w-1 rounded-l-full bg-gradient-to-b from-primary-indigo to-primary-purple" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile Details / Theme Switcher / Logout */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
        {/* Theme Toggle switch */}
        <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/40 p-2 rounded-xl border border-slate-100 dark:border-slate-800/60">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 pl-2 uppercase tracking-wider">
            Theme
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setDarkMode(false)}
              className={`p-1.5 rounded-lg transition-all ${
                !darkMode 
                  ? 'bg-white text-warning shadow-sm' 
                  : 'text-slate-400 hover:text-slate-300'
              }`}
              title="Light Mode"
            >
              <Sun size={15} />
            </button>
            <button
              onClick={() => setDarkMode(true)}
              className={`p-1.5 rounded-lg transition-all ${
                darkMode 
                  ? 'bg-slate-700 text-primary-indigo shadow-sm' 
                  : 'text-slate-500 hover:text-slate-600'
              }`}
              title="Dark Mode"
            >
              <Moon size={15} />
            </button>
          </div>
        </div>

        {/* User profile footer */}
        {user && (
          <div className="flex items-center gap-3 px-2">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm"
              style={{ background: 'linear-gradient(135deg, #6366F1, #7C3AED)' }}
            >
              {user.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                {user.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.email}
              </p>
            </div>
          </div>
        )}

        {/* Logout trigger */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-danger dark:hover:text-danger transition-all group"
        >
          <LogOut size={18} className="text-slate-400 group-hover:text-danger" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
