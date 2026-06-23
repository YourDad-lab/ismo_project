import { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import { Calendar, Edit2, Trash2, ChevronRight, ChevronLeft } from 'lucide-react';

const TaskKanban = ({ projectId, onEditTask }) => {
  const { tasks, moveTask, deleteTask } = useContext(AppContext);
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }

  // Filter tasks belonging to the current project
  const projectTasks = tasks.filter(t => t.projectId === projectId);

  const columns = [
    { id: 'Pending', title: 'Pending', color: 'border-t-amber-500 bg-amber-500/5', dotColor: 'bg-amber-500' },
    { id: 'In Progress', title: 'In Progress', color: 'border-t-indigo-500 bg-indigo-500/5', dotColor: 'bg-indigo-500' },
    { id: 'Completed', title: 'Completed', color: 'border-t-green-500 bg-green-500/5', dotColor: 'bg-green-500' }
  ];

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, columnStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      moveTask(taskId, columnStatus);
    }
  };

  const handleDeleteClick = (taskId, name) => {
    setDeleteTarget({ id: taskId, name });
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteTask(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  // Helper to shift status with click buttons for accessibility
  const shiftStatus = (task, direction) => {
    const statuses = ['Pending', 'In Progress', 'Completed'];
    const idx = statuses.indexOf(task.status);
    let nextIdx = idx + direction;
    if (nextIdx >= 0 && nextIdx < statuses.length) {
      moveTask(task.id, statuses[nextIdx]);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      {columns.map((col) => {
        const columnTasks = projectTasks.filter(t => t.status === col.id);

        return (
          <div 
            key={col.id}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`flex flex-col rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 border-t-4 ${col.color} p-4 min-h-[450px] transition-colors duration-200`}
          >
            {/* Column Header */}
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-50 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                <h3 className="font-outfit text-sm font-bold text-slate-850 dark:text-slate-200">
                  {col.title}
                </h3>
                <span className="text-[10px] bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800/80 px-2 py-0.5 rounded-lg text-slate-500 dark:text-slate-400 font-bold">
                  {columnTasks.length}
                </span>
              </div>
            </div>

            {/* Cards Area */}
            <div className="flex-1 space-y-3.5">
              {columnTasks.length > 0 ? (
                columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 p-4 rounded-xl shadow-soft hover:shadow-soft-lg transition-all duration-200 cursor-grab active:cursor-grabbing group relative border-l-2 border-l-slate-200 dark:border-l-slate-700"
                  >
                    {/* Card Title */}
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 leading-snug group-hover:text-primary-indigo transition-colors">
                      {task.name}
                    </h4>

                    {/* Description */}
                    {task.description && (
                      <p className="text-[10px] text-slate-450 dark:text-slate-400 line-clamp-2 mb-3">
                        {task.description}
                      </p>
                    )}

                    {/* Bottom Metadata row */}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50 dark:border-slate-800/60 text-[10px]">
                      
                      {/* Priority Badge */}
                      <span className={`font-bold px-1.5 py-0.5 rounded-full ${
                        task.priority === 'High' ? 'bg-red-50 text-danger dark:bg-red-950/20' :
                        task.priority === 'Medium' ? 'bg-amber-50 text-warning dark:bg-amber-950/20' :
                        'bg-slate-50 text-slate-500 dark:bg-slate-850'
                      }`}>
                        {task.priority}
                      </span>

                      {/* Due Date */}
                      <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 font-semibold uppercase">
                        <Calendar size={10} />
                        <span>{new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>

                    </div>

                    {/* Action Overlays visible on hover */}
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-slate-800 pl-1.5 rounded-lg">
                      <button
                        onClick={() => onEditTask(task)}
                        className="p-1 text-slate-400 hover:text-primary-purple hover:bg-slate-50 dark:hover:bg-slate-700 rounded"
                        title="Edit Task"
                      >
                        <Edit2 size={11} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(task.id, task.name)}
                        className="p-1 text-slate-400 hover:text-danger hover:bg-red-50 dark:hover:bg-red-950/20 rounded"
                        title="Delete Task"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>

                    {/* Shift Controls (Click-to-Move fallback buttons) */}
                    <div className="mt-3 flex justify-between items-center pt-2 border-t border-slate-50 dark:border-slate-800/40">
                      <button 
                        onClick={() => shiftStatus(task, -1)}
                        disabled={task.status === 'Pending'}
                        className="p-1 text-slate-400 hover:text-primary-indigo dark:hover:text-primary-indigo disabled:opacity-20 transition-all rounded hover:bg-slate-50 dark:hover:bg-slate-750"
                        title="Move Left"
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <span className="text-[9px] font-bold text-slate-350 dark:text-slate-600 uppercase tracking-widest pointer-events-none">Drag or Move</span>
                      <button 
                        onClick={() => shiftStatus(task, 1)}
                        disabled={task.status === 'Completed'}
                        className="p-1 text-slate-400 hover:text-primary-indigo dark:hover:text-primary-indigo disabled:opacity-20 transition-all rounded hover:bg-slate-50 dark:hover:bg-slate-750"
                        title="Move Right"
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>

                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Drop tasks here</span>
                </div>
              )}
            </div>

          </div>
        );
      })}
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
    </>
  );
};

export default TaskKanban;
