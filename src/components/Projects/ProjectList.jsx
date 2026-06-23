import { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import { Search, Plus, ArrowUpDown, Eye, Edit2, Trash2, Calendar, FolderKanban } from 'lucide-react';
import ProjectModal from './ProjectModal';

const ProjectList = () => {
  const { 
    projects, 
    tasks, 
    deleteProject, 
    setSelectedProjectId, 
    setActiveTab, 
    searchQuery,
    setSearchQuery 
  } = useContext(AppContext);

  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingProject, setEditingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }

  // Filter projects by status, search, and sort
  const filteredProjects = projects
    .filter(p => {
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (p.description ?? '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'endDate') return new Date(a.endDate) - new Date(b.endDate);
      if (sortBy === 'tasks') {
        const aCount = tasks.filter(t => t.projectId === a.id).length;
        const bCount = tasks.filter(t => t.projectId === b.id).length;
        return bCount - aCount;
      }
      return 0;
    });

  const getProgress = (projId) => {
    const projTasks = tasks.filter(t => t.projectId === projId);
    if (projTasks.length === 0) return 0;
    const completed = projTasks.filter(t => t.status === 'Completed').length;
    return Math.round((completed / projTasks.length) * 100);
  };

  const handleViewDetails = (projId) => {
    setSelectedProjectId(projId);
    setActiveTab('projects');
  };

  const handleEditClick = (proj, e) => {
    e.stopPropagation();
    setEditingProject(proj);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleDeleteClick = (projId, name, e) => {
    e.stopPropagation();
    setDeleteTarget({ id: projId, name });
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteProject(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  const handleCreateClick = () => {
    setEditingProject(null);
    setModalMode('create');
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header Area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-outfit text-2xl font-bold text-slate-800 dark:text-white">Projects</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Manage, structure, and track all team deliverables</p>
        </div>
        <button
          onClick={handleCreateClick}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-indigo to-primary-purple hover:opacity-95 shadow-md transition-all active:scale-95"
        >
          <Plus size={16} />
          <span>New Project</span>
        </button>
      </div>

      {/* Controls: Search, Filter, Sort */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl shadow-soft transition-colors duration-200">
        
        {/* Search Input */}
        <div className="w-full md:w-80 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={15} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="block w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all text-xs"
          />
        </div>

        {/* Filters and sorting */}
        <div className="w-full md:w-auto flex flex-wrap items-center gap-3 justify-end">
          
          {/* Status filter selection */}
          <div className="flex items-center gap-1.5 text-xs bg-slate-50 dark:bg-slate-800/40 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
            {['All', 'Not Started', 'In Progress', 'Completed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  statusFilter === status 
                    ? 'bg-white dark:bg-slate-700 text-primary-indigo shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Sort selector dropdown */}
          <div className="flex items-center gap-2 text-xs">
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none pl-8 pr-8 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 font-semibold focus:outline-none focus:ring-2 focus:ring-primary-indigo/20 focus:border-primary-indigo transition-all cursor-pointer"
              >
                <option value="name">Sort by Name</option>
                <option value="endDate">Sort by Due Date</option>
                <option value="tasks">Sort by Tasks Count</option>
              </select>
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
                <ArrowUpDown size={13} />
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Projects Table grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-soft overflow-hidden transition-colors duration-200">
        {filteredProjects.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/50 dark:bg-slate-800/40 text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Project Name</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Timeline</th>
                  <th className="px-6 py-4">Tasks</th>
                  <th className="px-6 py-4">Progress</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {filteredProjects.map((proj) => {
                  const projTasks = tasks.filter(t => t.projectId === proj.id);
                  const completedCount = projTasks.filter(t => t.status === 'Completed').length;
                  const progressVal = getProgress(proj.id);

                  return (
                    <tr 
                      key={proj.id}
                      onClick={() => handleViewDetails(proj.id)}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors cursor-pointer group"
                    >
                      {/* Name & Desc */}
                      <td className="px-6 py-4 max-w-sm">
                        <div className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary-indigo transition-colors font-outfit">
                          {proj.name}
                        </div>
                        <div className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {proj.description}
                        </div>
                      </td>

                      {/* Status Badges */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          proj.status === 'Completed' ? 'bg-green-50 text-success dark:bg-green-950/20' :
                          proj.status === 'In Progress' ? 'bg-indigo-50 text-primary-indigo dark:bg-indigo-950/20' :
                          'bg-slate-100 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            proj.status === 'Completed' ? 'bg-success' :
                            proj.status === 'In Progress' ? 'bg-primary-indigo' :
                            'bg-slate-400'
                          }`} />
                          {proj.status}
                        </span>
                      </td>

                      {/* Timeline Dates */}
                      <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <div className="flex items-center gap-1">
                          <Calendar size={12} className="text-slate-400" />
                          <span>{new Date(proj.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          <span className="text-slate-300 dark:text-slate-700 mx-0.5">→</span>
                          <span>{new Date(proj.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                      </td>

                      {/* Task Count Ratio */}
                      <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-300 font-bold font-outfit">
                        {completedCount} / {projTasks.length} tasks
                      </td>

                      {/* Progress Bar details */}
                      <td className="px-6 py-4 max-w-xs">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${
                                progressVal === 100 
                                  ? 'bg-success' 
                                  : 'bg-gradient-to-r from-primary-indigo to-primary-purple'
                              }`}
                              style={{ width: `${progressVal}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 min-w-8 text-right font-outfit">
                            {progressVal}%
                          </span>
                        </div>
                      </td>

                      {/* Row Action buttons */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleViewDetails(proj.id); }}
                            className="p-1.5 text-slate-400 hover:text-primary-indigo dark:hover:text-primary-indigo hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            onClick={(e) => handleEditClick(proj, e)}
                            className="p-1.5 text-slate-400 hover:text-primary-purple dark:hover:text-primary-purple hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            title="Edit Project"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={(e) => handleDeleteClick(proj.id, proj.name, e)}
                            className="p-1.5 text-slate-400 hover:text-danger dark:hover:text-danger hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                            title="Delete Project"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            <FolderKanban className="mx-auto text-slate-300 dark:text-slate-700 mb-3" size={40} />
            <h3 className="font-outfit text-base font-bold text-slate-700 dark:text-slate-300">No projects found</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">Try adjusting your filters or create a new project to populate the list.</p>
          </div>
        )}
      </div>

      {/* Create/Edit Project Modal */}
      {showModal && (
        <ProjectModal 
          mode={modalMode}
          project={editingProject}
          onClose={() => setShowModal(false)}
        />
      )}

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
            <h3 className="font-outfit text-lg font-bold text-slate-900 dark:text-white">Delete Project?</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              This will permanently delete <span className="font-semibold text-slate-700 dark:text-slate-200">&ldquo;{deleteTarget.name}&rdquo;</span> and all its associated tasks. This action cannot be undone.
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
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProjectList;
