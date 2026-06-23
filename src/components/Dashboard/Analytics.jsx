import { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { SVGDonutChart, SVGDualLineChart, SVGBarChart } from '../UI/SVGCharts';
import { Calendar, ChevronRight, TrendingUp } from 'lucide-react';

const Analytics = () => {
  const { projects, tasks, activities, setActiveTab, setSelectedProjectId } = useContext(AppContext);

  // 1. Calculate Project Statuses
  const notStarted = projects.filter(p => p.status === 'Not Started').length;
  const inProgress = projects.filter(p => p.status === 'In Progress').length;
  const completed = projects.filter(p => p.status === 'Completed').length;

  const projectStatusData = [
    { label: 'Not Started', value: notStarted, color: '#94A3B8' },
    { label: 'In Progress', value: inProgress, color: '#6366F1' },
    { label: 'Completed', value: completed, color: '#22C55E' }
  ];

  // Calculate task counts
  const totalTasks = tasks.length;
  const completedTasksCount = tasks.filter(t => t.status === 'Completed').length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

  // 2. Real 6-month dual trend: tasks added vs tasks completed per month
  const getMonthlyTrend = () => {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleDateString('en-US', { month: 'short' }),
        year: d.getFullYear(),
        month: d.getMonth(), // 0-indexed
      });
    }

    const seriesAdded = months.map(({ label, year, month }) => {
      const count = tasks.filter(t => {
        if (!t.created_at) return false;
        const d = new Date(t.created_at);
        return d.getFullYear() === year && d.getMonth() === month;
      }).length;
      return { label, value: count };
    });

    const seriesCompleted = months.map(({ label, year, month }) => {
      const count = tasks.filter(t => {
        if (!t.created_at || t.status !== 'Completed') return false;
        const d = new Date(t.created_at);
        return d.getFullYear() === year && d.getMonth() === month;
      }).length;
      return { label, value: count };
    });

    return { seriesAdded, seriesCompleted };
  };

  const { seriesAdded, seriesCompleted } = getMonthlyTrend();

  // 3. Real-Time Weekly Activity — tasks created per day of the current week (Mon–Sun)
  const getWeeklyTaskData = () => {
    const now = new Date();
    // Find Monday of the current week (ISO week starts Monday)
    const dayOfWeek = now.getDay(); // 0=Sun,1=Mon,...,6=Sat
    const diffToMonday = (dayOfWeek === 0 ? -6 : 1 - dayOfWeek);
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(now.getDate() + diffToMonday);

    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const todayIdx = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // index 0–6 (Mon=0)

    return dayLabels.map((label, idx) => {
      const dayStart = new Date(monday);
      dayStart.setDate(monday.getDate() + idx);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const count = tasks.filter(t => {
        if (!t.created_at) return false;
        const d = new Date(t.created_at);
        return d >= dayStart && d <= dayEnd;
      }).length;

      return { label, value: count, isToday: idx === todayIdx };
    });
  };

  const barChartData = getWeeklyTaskData();

  // Compute week range label e.g. "Jun 23 – Jun 29"
  const getWeekRangeLabel = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${fmt(monday)} – ${fmt(sunday)}`;
  };

  const weekRangeLabel = getWeekRangeLabel();
  const totalThisWeek = barChartData.reduce((sum, d) => sum + d.value, 0);

  // 4. Filter Upcoming Tasks (Pending/In Progress sorted by due date)
  const upcomingTasks = tasks
    .filter(t => t.status !== 'Completed')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  const handleProjectClick = (projId) => {
    setSelectedProjectId(projId);
    setActiveTab('projects');
  };

  const formatRelativeTime = (isoString) => {
    if (!isoString) return '';
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    return `${diffDays}d ago`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* LEFT COLUMN - Charts (Span 2) */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Project Status Donut & Tasks Progress */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Donut chart card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft transition-colors duration-200">
            <h3 className="font-outfit text-base font-bold text-slate-800 dark:text-white mb-2">
              Projects Overview
            </h3>
            <SVGDonutChart data={projectStatusData} />
            
            {/* Task completion progress bar */}
            <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800/60">
              <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                <span>Tasks Progress</span>
                <span>{completionPercentage}% ({completedTasksCount}/{totalTasks} completed)</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary-indigo to-primary-purple rounded-full transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Weekly Activity Bar chart card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft transition-colors duration-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-outfit text-base font-bold text-slate-800 dark:text-white">
                  This Week&apos;s Activity
                </h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5 uppercase tracking-wider">
                  {weekRangeLabel}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-lg font-extrabold text-slate-800 dark:text-white font-outfit leading-none">
                  {totalThisWeek}
                </span>
                <span className="text-[10px] bg-primary-indigo/10 border border-primary-indigo/20 px-2 py-0.5 rounded-lg text-primary-indigo font-bold uppercase">
                  Tasks Added
                </span>
              </div>
            </div>
            <SVGBarChart data={barChartData} />
          </div>
        </div>

        {/* Task Trend Dual Line Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft transition-colors duration-200">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="font-outfit text-base font-bold text-slate-800 dark:text-white">
                6-Month Task Trend
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">
                Tasks added vs. completed — your personal progress over 6 months
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <TrendingUp size={14} className="text-success" />
              <span className="text-[10px] bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900/40 px-2.5 py-1 rounded-lg text-success font-bold uppercase">
                {completedTasksCount} Done
              </span>
            </div>
          </div>
          <SVGDualLineChart
            seriesA={seriesAdded}
            seriesB={seriesCompleted}
            labelA="Tasks Added"
            labelB="Completed"
          />
        </div>

        {/* Recent Projects quick table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-soft overflow-hidden transition-colors duration-200">
          <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
            <h3 className="font-outfit text-base font-bold text-slate-800 dark:text-white">Recent Projects</h3>
            <button 
              onClick={() => setActiveTab('projects')}
              className="text-xs text-primary-indigo hover:text-primary-purple font-semibold transition-all flex items-center"
            >
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/50 dark:bg-slate-800/40 text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider border-b border-slate-50 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3">Project Name</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">End Date</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                {projects.slice(0, 3).map((proj) => (
                  <tr key={proj.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {proj.name}
                      </div>
                      <div className="text-xs text-slate-400 dark:text-slate-500 max-w-xs truncate">{proj.description}</div>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${
                        proj.status === 'Completed' ? 'bg-green-50 text-success dark:bg-green-950/20' :
                        proj.status === 'In Progress' ? 'bg-indigo-50 text-primary-indigo dark:bg-indigo-950/20' :
                        'bg-slate-50 text-slate-500 dark:bg-slate-800'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          proj.status === 'Completed' ? 'bg-success' :
                          proj.status === 'In Progress' ? 'bg-primary-indigo' :
                          'bg-slate-400'
                        }`} />
                        {proj.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {formatDate(proj.endDate)}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => handleProjectClick(proj.id)}
                        className="text-xs text-primary-indigo hover:underline font-semibold"
                      >
                        View Project
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN - Activity Feed & Upcoming Tasks */}
      <div className="space-y-6">
        
        {/* Recent Activity panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft transition-colors duration-200">
          <div className="flex justify-between items-center mb-4 border-b border-slate-50 dark:border-slate-800/80 pb-3">
            <h3 className="font-outfit text-base font-bold text-slate-800 dark:text-white">
              Recent Activity
            </h3>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">Feed</span>
          </div>

          <div className="space-y-4">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="flex gap-3 items-start relative group">
                <div className="mt-1 shrink-0 z-10">
                  <div className={`w-2.5 h-2.5 rounded-full ring-4 ring-white dark:ring-slate-900 ${
                    act.type === 'project' ? 'bg-primary-indigo' :
                    act.type === 'task' ? 'bg-primary-purple' :
                    act.type === 'status' ? 'bg-success' : 'bg-warning'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-tight">
                    {act.message}
                  </p>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase mt-1 block">
                    {formatRelativeTime(act.created_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Deadlines / Tasks panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft transition-colors duration-200">
          <div className="flex justify-between items-center mb-4 border-b border-slate-50 dark:border-slate-800/80 pb-3">
            <h3 className="font-outfit text-base font-bold text-slate-800 dark:text-white">
              Upcoming Tasks
            </h3>
            <button
              onClick={() => setActiveTab('tasks')}
              className="text-xs text-primary-indigo hover:text-primary-purple font-semibold transition-all"
            >
              View all
            </button>
          </div>

          <div className="space-y-3.5">
            {upcomingTasks.length > 0 ? (
              upcomingTasks.map((task) => {
                const proj = projects.find(p => p.id === task.projectId);
                return (
                  <div 
                    key={task.id}
                    className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100/60 dark:border-slate-800 rounded-xl hover:border-slate-200/80 dark:hover:border-slate-700/80 transition-all cursor-pointer"
                    onClick={() => handleProjectClick(task.projectId)}
                  >
                    <div className="flex-1 min-w-0 pr-3">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
                        {task.name}
                      </p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold truncate uppercase mt-0.5">
                        {proj?.name}
                      </p>
                    </div>

                    <div className="flex flex-col items-end shrink-0">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full mb-1 ${
                        task.priority === 'High' ? 'bg-red-50 text-danger dark:bg-red-950/20' :
                        task.priority === 'Medium' ? 'bg-amber-50 text-warning dark:bg-amber-950/20' :
                        'bg-slate-50 text-slate-500 dark:bg-slate-800'
                      }`}>
                        {task.priority}
                      </span>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase">
                        <Calendar size={10} />
                        <span>{new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-slate-400 dark:text-slate-500 text-xs py-6 text-center">No upcoming tasks.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Analytics;
