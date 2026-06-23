import { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { SVGSparkline } from '../UI/SVGCharts';
import { 
  FolderKanban, 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  TrendingUp 
} from 'lucide-react';

const StatsCards = () => {
  const { projects, tasks } = useContext(AppContext);

  // ── Live counts ──────────────────────────────────────────────────
  const totalProjects    = projects.length;
  const totalTasks       = tasks.length;
  const completedTasks   = tasks.filter(t => t.status === 'Completed').length;
  const pendingTasks     = tasks.filter(t => t.status === 'Pending').length;
  const progressProjects = projects.filter(p => p.status === 'In Progress').length;
  const inProgressTasks  = tasks.filter(t => t.status === 'In Progress').length;
  const completionRate   = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const today            = new Date();
  const overdueTasks     = tasks.filter(
    t => t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) < today
  ).length;

  /**
   * Build a 7-day sparkline by counting items (filtered by a predicate)
   * whose created_at falls on each of the last 7 days.
   * Day 0 = 6 days ago, Day 6 = today.
   * Returns an array of 7 numbers.
   */
  const buildSparkline = (items, predicate = () => true) => {
    return Array.from({ length: 7 }, (_, i) => {
      const dayStart = new Date(today);
      dayStart.setDate(today.getDate() - (6 - i));
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);
      return items.filter(item => {
        if (!predicate(item)) return false;
        if (!item.created_at) return false;
        const d = new Date(item.created_at);
        return d >= dayStart && d <= dayEnd;
      }).length;
    });
  };

  // ── 7-day sparkline data per card ────────────────────────────────
  const projectsSparkline   = buildSparkline(projects);
  const tasksSparkline      = buildSparkline(tasks);
  const completedSparkline  = buildSparkline(tasks, t => t.status === 'Completed');
  const pendingSparkline    = buildSparkline(tasks, t => t.status === 'Pending');
  const progressSparkline   = buildSparkline(projects, p => p.status === 'In Progress');

  const cardsData = [
    {
      title: 'Total Projects',
      value: totalProjects,
      trend: progressProjects > 0 ? `${progressProjects} in progress` : 'No active projects',
      trendType: progressProjects > 0 ? 'positive' : 'neutral',
      icon: FolderKanban,
      color: '#6366F1',
      points: projectsSparkline,
    },
    {
      title: 'Total Tasks',
      value: totalTasks,
      trend: inProgressTasks > 0 ? `${inProgressTasks} in progress` : 'None in progress',
      trendType: inProgressTasks > 0 ? 'positive' : 'neutral',
      icon: CheckSquare,
      color: '#7C3AED',
      points: tasksSparkline,
    },
    {
      title: 'Completed Tasks',
      value: completedTasks,
      trend: `${completionRate}% completion rate`,
      trendType: completionRate > 0 ? 'positive' : 'neutral',
      icon: TrendingUp,
      color: '#22C55E',
      points: completedSparkline,
    },
    {
      title: 'Pending Tasks',
      value: pendingTasks,
      trend: overdueTasks > 0 ? `${overdueTasks} overdue` : 'None overdue',
      trendType: overdueTasks > 0 ? 'warning' : 'neutral',
      icon: AlertCircle,
      color: '#F59E0B',
      points: pendingSparkline,
    },
    {
      title: 'Projects In Progress',
      value: progressProjects,
      trend: progressProjects > 0 ? 'Active now' : 'None active',
      trendType: progressProjects > 0 ? 'positive' : 'neutral',
      icon: Clock,
      color: '#EF4444',
      points: progressSparkline,
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
      {cardsData.map((card, idx) => {
        const Icon = card.icon;
        const hasData = card.points.some(p => p > 0);
        return (
          <div 
            key={idx}
            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft card-hover transition-colors duration-200"
          >
            {/* Header */}
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {card.title}
              </span>
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center" 
                style={{ backgroundColor: `${card.color}15`, color: card.color }}
              >
                <Icon size={16} />
              </div>
            </div>

            {/* Value & Trend */}
            <div className="mt-3">
              <h4 className="text-3xl font-extrabold text-slate-800 dark:text-white font-outfit">
                {card.value}
              </h4>
              <span className={`text-[10px] font-bold mt-1 inline-block ${
                card.trendType === 'positive' ? 'text-success' : 
                card.trendType === 'warning'  ? 'text-warning' :
                'text-slate-400 dark:text-slate-500'
              }`}>
                {card.trend}
              </span>
            </div>

            {/* Sparkline — shows 7-day activity, flat line when no data */}
            <div className="mt-4 h-9">
              {hasData ? (
                <SVGSparkline points={card.points} color={card.color} />
              ) : (
                /* Flat baseline when no activity in last 7 days */
                <svg viewBox="0 0 120 36" className="w-full h-full">
                  <line
                    x1="0" y1="28" x2="120" y2="28"
                    stroke={card.color}
                    strokeOpacity="0.25"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                </svg>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
