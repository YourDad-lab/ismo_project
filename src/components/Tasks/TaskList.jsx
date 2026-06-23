import { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import { Edit2, Trash2, Calendar, Search } from 'lucide-react';

const TaskList = ({ projectId, onEditTask }) => {
  const { tasks, deleteTask } = useContext(AppContext);
  const [taskSearch, setTaskSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }

  // Filter tasks belonging to the current project
  const projectTasks = tasks.filter(t => t.projectId === projectId);

  const filteredTasks = projectTasks.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(taskSearch.toLowerCase()) ||
                          (t.description ?? '').toLowerCase().includes(taskSearch.toLowerCase());
    const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteTask(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filtering Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50/50 dark:bg-slate-800/20 p-3.5 border border-slate-100 dark:border-slate-800/80 rounded-2xl">
        
        {/* Search */}
        <div className="w-full sm:w-64 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={14} />
          </div>
          <input
            type="text"
            value={taskSearch}
            onChange={(e) => setTaskSearch(e.target.value)}
            placeholder="Search tasks..."
            className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all text-xs"
          />
        </div>

        {/* Priority & Status Dropdown Filters */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end text-xs">
          
          {/* Priority filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 dark:text-slate-500 font-semibold">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-2 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold focus:outline-none focus:ring-2 focus:ring-primary-indigo/10 cursor-pointer"
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 dark:text-slate-500 font-semibold">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold focus:outline-none focus:ring-2 focus:ring-primary-indigo/10 cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

        </div>
      </div>

      {/* Tasks Table list */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-soft overflow-hidden transition-colors duration-200">
        {filteredTasks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/50 dark:bg-slate-800/40 text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3.5">Task Name</th>
                  <th className="px-6 py-3.5">Priority</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Due Date</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/15 transition-colors">
                    <td className="px-6 py-3.5 max-w-xs">
                      <div className="font-semibold text-slate-800 dark:text-slate-250 text-xs">
                        {task.name}
                      </div>
                      {task.description && (
                        <div className="text-[11px] text-slate-450 dark:text-slate-500 truncate mt-0.5 max-w-xs">
                          {task.description}
                        </div>
                      )}
                    </td>

                    {/* Priority Badge */}
                    <td className="px-6 py-3.5">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        task.priority === 'High' ? 'bg-red-50 text-danger dark:bg-red-950/20' :
                        task.priority === 'Medium' ? 'bg-amber-50 text-warning dark:bg-amber-950/20' :
                        'bg-slate-50 text-slate-500 dark:bg-slate-800'
                      }`}>
                        {task.priority}
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold ${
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

                    {/* Due Date */}
                    <td className="px-6 py-3.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} className="text-slate-450" />
                        <span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEditTask(task)}
                          className="p-1 text-slate-400 hover:text-primary-purple hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Edit Task"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ id: task.id, name: task.name })}
                          className="p-1 text-slate-400 hover:text-danger hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 px-4">
            <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">No tasks found matching your filters.</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setDeleteTarget(null)}>
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <div
            className="relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-soft-lg p-6 max-w-sm w-full animate-fade-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center mb-4">
              <Trash2 size={22} className="text-danger" />
            </div>
            <h3 className="font-outfit text-lg font-bold text-slate-900 dark:text-white">Delete Task?</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              This will permanently delete <span className="font-semibold text-slate-700 dark:text-slate-200">&ldquo;{deleteTarget.name}&rdquo;</span>. This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3 justify-end">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-danger hover:bg-red-600 rounded-xl transition-colors shadow-sm"
              >
                Delete Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskList;
