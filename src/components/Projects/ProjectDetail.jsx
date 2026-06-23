import { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import { ArrowLeft, Edit2, Trash2, Calendar, ClipboardList, BarChart3, Clock, CheckCircle2, LayoutGrid, ListPlus, Plus, List } from 'lucide-react';
import TaskList from '../Tasks/TaskList';
import TaskKanban from '../Tasks/TaskKanban';
import TaskModal from '../Tasks/TaskModal';
import ProjectModal from './ProjectModal';
import { SVGDonutChart, SVGBarChart } from '../UI/SVGCharts';

const ProjectDetail = () => {
  const { 
    selectedProjectId, 
    setSelectedProjectId, 
    projects, 
    tasks, 
    deleteProject 
  } = useContext(AppContext);

  const [activeSubTab, setActiveSubTab] = useState('overview'); // 'overview', 'tasks', 'statistics'
  const [taskViewMode, setTaskViewMode] = useState('kanban'); // 'list' or 'kanban'
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showProjectModal, setShowProjectModal] = useState(false);

  const project = projects.find(p => p.id === selectedProjectId);

  if (!project) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl">
        <p className="text-slate-500 dark:text-slate-400">Project not found or was deleted.</p>
        <button 
          onClick={() => setSelectedProjectId(null)}
          className="mt-4 px-4 py-2 bg-primary-indigo text-white rounded-xl text-sm font-semibold"
        >
          Back to Projects List
        </button>
      </div>
    );
  }

  // Task Statistics
  const projectTasks = tasks.filter(t => t.projectId === project.id);
  const totalTasks = projectTasks.length;
  const completedTasks = projectTasks.filter(t => t.status === 'Completed').length;
  const inProgressTasks = projectTasks.filter(t => t.status === 'In Progress').length;
  const pendingTasks = projectTasks.filter(t => t.status === 'Pending').length;
  const openTasks = totalTasks - completedTasks;
  const progressVal = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Upcoming Deadlines (Pending tasks sorted by date)
  const upcomingDeadlines = projectTasks
    .filter(t => t.status !== 'Completed')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);

  // Statistics Distributions
  const priorityHigh = projectTasks.filter(t => t.priority === 'High').length;
  const priorityMed = projectTasks.filter(t => t.priority === 'Medium').length;
  const priorityLow = projectTasks.filter(t => t.priority === 'Low').length;

  const statusDonutData = [
    { label: 'Pending', value: pendingTasks, color: '#F59E0B' },
    { label: 'In Progress', value: inProgressTasks, color: '#6366F1' },
    { label: 'Completed', value: completedTasks, color: '#22C55E' }
  ];

  const priorityBarData = [
    { label: 'High Priority', value: priorityHigh },
    { label: 'Medium Priority', value: priorityMed },
    { label: 'Low Priority', value: priorityLow }
  ];

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const handleDeleteProject = () => {
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteProject = () => {
    deleteProject(project.id);
    setDeleteConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Detail Header / Nav Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        
        {/* Back Link */}
        <button
          onClick={() => setSelectedProjectId(null)}
          className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-primary-indigo dark:hover:text-primary-indigo transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Projects list</span>
        </button>

        {/* Project Title and Meta Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-outfit text-2xl font-bold text-slate-800 dark:text-white">
                {project.name}
              </h2>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                project.status === 'Completed' ? 'bg-green-50 text-success dark:bg-green-950/20' :
                project.status === 'In Progress' ? 'bg-indigo-50 text-primary-indigo dark:bg-indigo-950/20' :
                'bg-slate-100 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400'
              }`}>
                {project.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl font-medium">{project.description}</p>
          </div>

          {/* Edit/Delete Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProjectModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all"
            >
              <Edit2 size={13} />
              <span>Edit Project</span>
            </button>
            <button
              onClick={handleDeleteProject}
              className="flex items-center gap-1.5 px-3 py-2 border border-red-200 dark:border-red-950/30 rounded-xl text-xs font-semibold text-danger hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
            >
              <Trash2 size={13} />
              <span>Delete Project</span>
            </button>
          </div>
        </div>

        {/* Dynamic overall progress row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-3 items-center">
          <div className="md:col-span-2 flex items-center gap-4">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Overall Progress</span>
            <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary-indigo to-primary-purple rounded-full transition-all duration-500"
                style={{ width: `${progressVal}%` }}
              />
            </div>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300 font-outfit">{progressVal}%</span>
          </div>

          <div className="flex items-center justify-end gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase">
            <Calendar size={12} className="text-slate-400" />
            <span>Timeline: {project.startDate}</span>
            <span className="text-slate-300 dark:text-slate-800">→</span>
            <span>{project.endDate}</span>
          </div>
        </div>

      </div>

      {/* Tabs Menu Navigation */}
      <div className="flex items-center gap-1 border-b border-slate-100 dark:border-slate-800">
        {[
          { id: 'overview', label: 'Overview', icon: ClipboardList },
          { id: 'tasks', label: 'Tasks', icon: ListPlus },
          { id: 'statistics', label: 'Statistics', icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 border-b-2 font-semibold text-xs transition-all uppercase tracking-wider ${
                isActive 
                  ? 'border-primary-indigo text-primary-indigo dark:text-primary-indigo' 
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENTS */}
      <div className="py-2">
        
        {/* OVERVIEW TAB */}
        {activeSubTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Health indicators */}
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-5">
              
              {/* Task Completion Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Completion</span>
                <span className="text-3xl font-extrabold text-slate-800 dark:text-white mt-1 block font-outfit">{progressVal}%</span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-medium">Tasks resolved in workspace</p>
              </div>

              {/* Open Tasks Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Open Tasks</span>
                <span className="text-3xl font-extrabold text-slate-800 dark:text-white mt-1 block font-outfit">{openTasks}</span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-medium">Pending & In Progress items</p>
              </div>

              {/* Completed Tasks Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Closed Tasks</span>
                <span className="text-3xl font-extrabold text-success mt-1 block font-outfit">{completedTasks}</span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-medium">Successfully completed goals</p>
              </div>

              {/* Detailed project details overview description */}
              <div className="sm:col-span-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
                <h4 className="font-outfit text-sm font-bold text-slate-800 dark:text-white mb-2">Scope and Purpose</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  This project, initiated on {project.startDate}, is scheduled to reach completion on {project.endDate}. 
                  The workspace is dedicated to tracking individual items and deliverables. Current tasks breakdown: 
                  {completedTasks} completed, {inProgressTasks} in progress, and {pendingTasks} pending.
                </p>
              </div>

            </div>

            {/* Upcoming Deadlines column */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
              <h3 className="font-outfit text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-1.5">
                <Clock size={16} className="text-primary-purple" />
                <span>Upcoming Deadlines</span>
              </h3>

              <div className="space-y-3">
                {upcomingDeadlines.length > 0 ? (
                  upcomingDeadlines.map((task) => (
                    <div 
                      key={task.id}
                      onClick={() => { setActiveSubTab('tasks'); }}
                      className="p-3 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100/50 dark:border-slate-800 rounded-xl hover:border-slate-200 dark:hover:border-slate-700 transition-all cursor-pointer flex justify-between items-start"
                    >
                      <div className="min-w-0 flex-1 pr-2.5">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
                          {task.name}
                        </p>
                        <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded-full mt-1.5 ${
                          task.priority === 'High' ? 'bg-red-50 text-danger dark:bg-red-950/20' :
                          task.priority === 'Medium' ? 'bg-amber-50 text-warning dark:bg-amber-950/20' :
                          'bg-slate-50 text-slate-500 dark:bg-slate-800'
                        }`}>
                          {task.priority} Priority
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-danger font-semibold uppercase flex items-center gap-1">
                          <Calendar size={10} />
                          {task.dueDate}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle2 className="mx-auto text-success mb-2" size={32} />
                    <p className="text-xs text-slate-400 dark:text-slate-500">All tasks completed or no pending deadlines!</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* TASKS TAB */}
        {activeSubTab === 'tasks' && (
          <div className="space-y-4">
            
            {/* View Mode controls */}
            <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-2xl shadow-soft">
              
              {/* Kanban or List switch */}
              <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => setTaskViewMode('list')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    taskViewMode === 'list'
                      ? 'bg-white dark:bg-slate-700 text-primary-indigo shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <List size={13} />
                  <span>List Layout</span>
                </button>
                <button
                  onClick={() => setTaskViewMode('kanban')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    taskViewMode === 'kanban'
                      ? 'bg-white dark:bg-slate-700 text-primary-indigo shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <LayoutGrid size={13} />
                  <span>Kanban Board</span>
                </button>
              </div>

              {/* Add Task button */}
              <button
                onClick={handleCreateTask}
                className="flex items-center gap-1 px-3 py-2 bg-primary-indigo text-white text-xs font-bold rounded-xl hover:opacity-90 shadow-sm transition-all"
              >
                <Plus size={14} />
                <span>Add Task</span>
              </button>

            </div>

            {/* List / Kanban renders */}
            {taskViewMode === 'list' ? (
              <TaskList 
                projectId={project.id} 
                onEditTask={handleEditTask}
              />
            ) : (
              <TaskKanban 
                projectId={project.id} 
                onEditTask={handleEditTask}
              />
            )}

          </div>
        )}

        {/* STATISTICS TAB */}
        {activeSubTab === 'statistics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Status Pie Chart */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
              <h3 className="font-outfit text-sm font-bold text-slate-800 dark:text-white mb-2">
                Task Status distribution
              </h3>
              <SVGDonutChart data={statusDonutData} />
            </div>

            {/* Priority Bar Chart */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft">
              <h3 className="font-outfit text-sm font-bold text-slate-800 dark:text-white mb-4">
                Priority Distribution
              </h3>
              <SVGBarChart data={priorityBarData} />
            </div>

          </div>
        )}

      </div>

      {/* Edit Project details modal */}
      {showProjectModal && (
        <ProjectModal 
          mode="edit"
          project={project}
          onClose={() => setShowProjectModal(false)}
        />
      )}

      {/* Create / Edit task modals */}
      {showTaskModal && (
        <TaskModal
          mode={editingTask ? 'edit' : 'create'}
          task={editingTask}
          projectId={project.id}
          onClose={() => setShowTaskModal(false)}
        />
      )}

      {/* Project Delete Confirmation Modal */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirmOpen(false)}>
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <div
            className="relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-soft-lg p-6 max-w-sm w-full animate-fade-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center mb-4">
              <Trash2 size={22} className="text-danger" />
            </div>
            <h3 className="font-outfit text-lg font-bold text-slate-900 dark:text-white">Delete Project?</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              This will permanently delete <span className="font-semibold text-slate-700 dark:text-slate-200">&ldquo;{project.name}&rdquo;</span> and all its tasks. This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3 justify-end">
              <button
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteProject}
                className="px-4 py-2 text-sm font-semibold text-white bg-danger hover:bg-red-600 rounded-xl transition-colors shadow-sm"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProjectDetail;
