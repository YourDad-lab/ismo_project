import { useContext, useState } from 'react';
import { AppProvider, AppContext } from './context/AppContext';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Sidebar from './components/Dashboard/Sidebar';
import TopNavbar from './components/Dashboard/TopNavbar';
import StatsCards from './components/Dashboard/StatsCards';
import Analytics from './components/Dashboard/Analytics';
import ProjectList from './components/Projects/ProjectList';
import ProjectDetail from './components/Projects/ProjectDetail';
import TaskKanban from './components/Tasks/TaskKanban';
import TaskModal from './components/Tasks/TaskModal';
import Settings from './components/Settings/Settings';
import { Calendar, Plus, FolderKanban, CheckSquare, Mail, ArrowLeft } from 'lucide-react';

const MainAppContent = () => {
  const { 
    user,
    authLoading,
    activeTab, 
    selectedProjectId,
    projects,
    tasks,
    emailConfirmationSent,
    pendingEmail,
    setEmailConfirmationSent,
  } = useContext(AppContext);

  const [authView, setAuthView] = useState('login'); // 'login' or 'register'
  
  // States for general global task view tab
  const [globalTaskView, setGlobalTaskView] = useState('list'); // 'list' or 'kanban'
  const [showGlobalTaskModal, setShowGlobalTaskModal] = useState(false);
  const [selectedProjFilter, setSelectedProjFilter] = useState('All');

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white dark:bg-slate-950 gap-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-indigo to-primary-purple flex items-center justify-center text-white font-bold text-xl shadow-md animate-pulse">
          PF
        </div>
        <div className="w-8 h-8 border-[3px] border-primary-indigo/20 border-t-primary-indigo rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase">Loading workspace...</p>
      </div>
    );
  }

  // Email confirmation screen — shown after sign-up when Supabase requires email verification
  if (emailConfirmationSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 px-6">
        <div className="max-w-md w-full text-center">
          {/* Animated mail icon */}
          <div className="mx-auto mb-8 w-24 h-24 rounded-3xl bg-gradient-to-br from-primary-indigo/10 to-primary-purple/10 border border-primary-indigo/15 flex items-center justify-center shadow-soft-lg">
            <Mail size={40} className="text-primary-indigo" strokeWidth={1.5} />
          </div>

          <h1 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white">Check your inbox</h1>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            We&apos;ve sent a confirmation link to
          </p>
          <p className="mt-1 text-sm font-bold text-primary-indigo dark:text-primary-purple">
            {pendingEmail}
          </p>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Click the link in that email to activate your account and sign in. The link expires in 24 hours.
          </p>

          <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-left space-y-2">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Didn&apos;t receive it?</p>
            <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1 list-disc list-inside">
              <li>Check your spam or junk folder</li>
              <li>Make sure you entered the right email address</li>
              <li>Wait a few minutes — it may be delayed</li>
            </ul>
          </div>

          <button
            onClick={() => { setEmailConfirmationSent(false); setAuthView('login'); }}
            className="mt-8 flex items-center justify-center gap-2 mx-auto text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-primary-indigo dark:hover:text-primary-purple transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Login
          </button>

          <p className="mt-12 text-xs text-slate-400 dark:text-slate-600">&copy; 2026 ProjectFlow. All rights reserved.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return authView === 'login' 
      ? <Login onNavigateToRegister={() => setAuthView('register')} />
      : <Register onNavigateToLogin={() => setAuthView('login')} />;
  }

  // Filter global tasks based on project filter dropdown
  const filteredTasks = tasks.filter(t => selectedProjFilter === 'All' || t.projectId === selectedProjFilter);

  return (
    <div className={`min-h-screen bg-bgLight dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200`}>
      
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main layout frame */}
      <div className="pl-64 flex flex-col min-h-screen">
        
        {/* Top bar header */}
        <TopNavbar />

        {/* Inner Scrollable Workspace Area */}
        <main className="flex-1 mt-16 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* 1. DASHBOARD VIEW */}
            {activeTab === 'dashboard' && (
              <>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="font-outfit text-2xl font-bold text-slate-800 dark:text-white">
                      Dashboard
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Welcome back, {user.name.split(' ')[0]}! Here is a summary of your workspace.</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-800 shadow-soft">
                    <Calendar size={14} className="text-primary-indigo" />
                    <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>

                {/* KPI Metrics */}
                <StatsCards />

                {/* Charts & Activity Logs */}
                <Analytics />
              </>
            )}

            {/* 2. PROJECTS TAB (List or Details) */}
            {activeTab === 'projects' && (
              selectedProjectId ? <ProjectDetail /> : <ProjectList />
            )}

            {/* 3. TASKS TAB (Global tasks board/list) */}
            {activeTab === 'tasks' && (
              <div className="space-y-6">
                
                {/* General Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="font-outfit text-2xl font-bold text-slate-800 dark:text-white">Global Task Workspace</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">View and update all active tasks across your projects</p>
                  </div>
                  {selectedProjFilter !== 'All' && (
                    <button
                      onClick={() => setShowGlobalTaskModal(true)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-indigo to-primary-purple hover:opacity-95 shadow-md transition-all active:scale-95 animate-fade-in"
                    >
                      <Plus size={16} />
                      <span>New Task</span>
                    </button>
                  )}
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3.5 rounded-2xl shadow-soft">
                  
                  {/* Layout selector */}
                  <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/40 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => setGlobalTaskView('list')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        globalTaskView === 'list'
                          ? 'bg-white dark:bg-slate-700 text-primary-indigo shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      List View
                    </button>
                    <button
                      onClick={() => setGlobalTaskView('kanban')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        globalTaskView === 'kanban'
                          ? 'bg-white dark:bg-slate-700 text-primary-indigo shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      Kanban Board
                    </button>
                  </div>

                  {/* Project Selector dropdown filter */}
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase">Project:</span>
                    <select
                      value={selectedProjFilter}
                      onChange={(e) => setSelectedProjFilter(e.target.value)}
                      className="px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 font-semibold focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all cursor-pointer"
                    >
                      <option value="All">All Projects</option>
                      {projects.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                </div>

                {/* Render Global Tasks List or Board */}
                {selectedProjFilter === 'All' && globalTaskView === 'kanban' ? (
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-soft text-center text-slate-500 dark:text-slate-400">
                    <FolderKanban className="mx-auto mb-3 text-slate-300 dark:text-slate-700" size={36} />
                    <h3 className="font-outfit text-sm font-bold text-slate-700 dark:text-slate-300">Kanban Board requires a project filter</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">Please select a specific project in the dropdown above to view its Kanban board.</p>
                  </div>
                ) : (
                  globalTaskView === 'list' ? (
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
                      {/* Sub-list of items */}
                      {filteredTasks.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs sm:text-sm">
                            <thead className="bg-slate-50/50 dark:bg-slate-800/40 text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase border-b border-slate-100 dark:border-slate-800">
                              <tr>
                                <th className="px-6 py-3.5">Task Name</th>
                                <th className="px-6 py-3.5">Project</th>
                                <th className="px-6 py-3.5">Priority</th>
                                <th className="px-6 py-3.5">Status</th>
                                <th className="px-6 py-3.5">Due Date</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                              {filteredTasks.map((task) => {
                                const proj = projects.find(p => p.id === task.projectId);
                                return (
                                  <tr key={task.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-800/10">
                                    <td className="px-6 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                                      {task.name}
                                    </td>
                                    <td className="px-6 py-3.5 text-xs text-slate-500 dark:text-slate-450 font-medium">
                                      {proj?.name || 'Unknown Project'}
                                    </td>
                                    <td className="px-6 py-3.5">
                                      <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                                        task.priority === 'High' ? 'bg-red-50 text-danger dark:bg-red-950/20' :
                                        task.priority === 'Medium' ? 'bg-amber-50 text-warning dark:bg-amber-950/20' :
                                        'bg-slate-55 text-slate-500 dark:bg-slate-800'
                                      }`}>
                                        {task.priority}
                                      </span>
                                    </td>
                                    <td className="px-6 py-3.5">
                                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                        task.status === 'Completed' ? 'bg-green-50 text-success dark:bg-green-950/20' :
                                        task.status === 'In Progress' ? 'bg-indigo-50 text-primary-indigo dark:bg-indigo-950/20' :
                                        'bg-amber-50 text-warning dark:bg-amber-950/20'
                                      }`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${
                                          task.status === 'Completed' ? 'bg-success' :
                                          task.status === 'In Progress' ? 'bg-primary-indigo' :
                                          'bg-warning'
                                        }`} />
                                        {task.status}
                                      </span>
                                    </td>
                                    <td className="px-6 py-3.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                                      {task.dueDate}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <CheckSquare className="mx-auto text-slate-300 dark:text-slate-700 mb-2" size={36} />
                          <p className="text-xs text-slate-400 dark:text-slate-500">No active tasks in this project filter.</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <TaskKanban 
                      projectId={selectedProjFilter} 
                      onEditTask={() => {}} // Disabled editing from global Kanban for simple UX
                    />
                  )
                )}

                {/* Create Task modal in global view */}
                {showGlobalTaskModal && (
                  <TaskModal
                    mode="create"
                    projectId={selectedProjFilter}
                    onClose={() => setShowGlobalTaskModal(false)}
                  />
                )}

              </div>
            )}

            {/* 4. SETTINGS TAB */}
            {activeTab === 'settings' && <Settings />}

          </div>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
};

export default App;
