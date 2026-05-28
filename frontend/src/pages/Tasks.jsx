import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';
import TaskModal from '../components/TaskModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Tasks = ({ searchVal }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // View settings
  const [viewMode, setViewMode] = useState('List'); // 'List' or 'Kanban'
  
  // Filter settings
  const [statusFilter, setStatusFilter] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState(''); // '', 'me', 'unassigned'
  
  // Modal settings
  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tasksRes, teamsRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/teams')
      ]);
      setTasks(tasksRes.data.tasks || []);
      setTeams(teamsRes.data.teams || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter logic
  const filteredTasks = tasks.filter((task) => {
    // 1. Text Search
    if (searchVal) {
      const query = searchVal.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(query);
      const matchDesc = task.description && task.description.toLowerCase().includes(query);
      if (!matchTitle && !matchDesc) return false;
    }

    // 2. Status Filter
    if (statusFilter && task.status !== statusFilter) {
      return false;
    }

    // 3. Team Filter
    if (teamFilter && task.teamId !== parseInt(teamFilter, 10)) {
      return false;
    }

    // 4. Assignee Filter
    if (assigneeFilter === 'me' && task.assigneeId !== user?.id) {
      return false;
    }
    if (assigneeFilter === 'unassigned' && task.assigneeId !== null) {
      return false;
    }

    return true;
  });

  const handleCreateTask = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${taskId}`);
        setTasks(tasks.filter(t => t.id !== taskId));
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete task.');
      }
    }
  };

  const handleUpdateStatus = async (task, newStatus) => {
    try {
      const res = await api.put(`/tasks/${task.id}`, { status: newStatus });
      setTasks(tasks.map(t => t.id === task.id ? res.data.task : t));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveTask = () => {
    fetchData();
  };

  const handleClearFilters = () => {
    setStatusFilter('');
    setTeamFilter('');
    setAssigneeFilter('');
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="text-primary font-bold animate-pulse text-lg">Loading Tasks Workspace...</div>
      </div>
    );
  }

  // Group tasks for Kanban columns
  const kanbanColumns = {
    Todo: filteredTasks.filter(t => t.status === 'Todo'),
    'In Progress': filteredTasks.filter(t => t.status === 'In Progress'),
    Completed: filteredTasks.filter(t => t.status === 'Completed')
  };

  return (
    <div className="max-w-container-max-width mx-auto space-y-10 text-left pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-display-lg font-display-lg text-on-surface">Active Tasks</h2>
          <p className="text-body-lg font-body-lg text-on-surface-variant max-w-xl">
            You have {tasks.filter(t => t.status !== 'Completed').length} active tasks requiring coordination in your enterprise workspace.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex bg-surface-container rounded-lg p-1 border border-white/5">
            <button
              onClick={() => setViewMode('List')}
              className={`px-4 py-2 rounded-md font-bold text-sm transition-all ${
                viewMode === 'List' ? 'bg-surface-container-high text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('Kanban')}
              className={`px-4 py-2 rounded-md font-bold text-sm transition-all ${
                viewMode === 'Kanban' ? 'bg-surface-container-high text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Kanban
            </button>
          </div>
          
          <button
            onClick={handleCreateTask}
            className="flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined">add</span>
            New Task
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-error/10 border border-error/20 text-error rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Task List Filter Bar */}
      <div className="flex flex-wrap items-center gap-4 bg-surface-container-low/40 p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-sm text-on-surface-variant select-none">filter_list</span>
          <span className="text-label-md font-bold text-on-surface-variant">Filters:</span>
        </div>

        {/* Status Dropdown */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-surface-container border border-white/10 rounded-full px-4 py-1.5 text-xs text-on-surface focus:ring-1 focus:ring-primary/20 outline-none"
        >
          <option value="">Status: All</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        {/* Team Dropdown */}
        <select
          value={teamFilter}
          onChange={(e) => setTeamFilter(e.target.value)}
          className="bg-surface-container border border-white/10 rounded-full px-4 py-1.5 text-xs text-on-surface focus:ring-1 focus:ring-primary/20 outline-none"
        >
          <option value="">Team: All</option>
          {teams.map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>

        {/* Assignee Dropdown */}
        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          className="bg-surface-container border border-white/10 rounded-full px-4 py-1.5 text-xs text-on-surface focus:ring-1 focus:ring-primary/20 outline-none"
        >
          <option value="">Assignee: All</option>
          <option value="me">Assigned to Me</option>
          <option value="unassigned">Unassigned</option>
        </select>

        {(statusFilter || teamFilter || assigneeFilter) && (
          <button
            onClick={handleClearFilters}
            className="text-primary text-label-md font-bold px-2 hover:underline text-xs"
          >
            Clear all
          </button>
        )}
      </div>

      {/* VIEWS */}
      {viewMode === 'List' ? (
        /* LIST VIEW */
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-surface-container-high/50">
                  <th className="px-6 py-4 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">
                    Task Description
                  </th>
                  <th className="px-6 py-4 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">
                    Team
                  </th>
                  <th className="px-6 py-4 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-4 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">
                    Due Date
                  </th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center text-on-surface-variant text-sm">
                      No tasks match the active filters.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`material-symbols-outlined text-[20px] select-none cursor-pointer ${
                              task.status === 'Completed' ? 'text-emerald-400 font-bold' : 'text-primary'
                            }`}
                            style={{ fontVariationSettings: `'FILL' ${task.status === 'Completed' ? 1 : 0}` }}
                            onClick={() => handleUpdateStatus(task, task.status === 'Completed' ? 'Todo' : 'Completed')}
                          >
                            {task.status === 'Completed' ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                          <div>
                            <span className={`text-body-sm font-medium ${task.status === 'Completed' ? 'line-through text-on-surface-variant' : 'text-on-surface'}`}>
                              {task.title}
                            </span>
                            {task.assignee && (
                              <p className="text-[10px] text-on-surface-variant">Assigned to: {task.assignee.name}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded bg-surface-container-highest text-on-surface-variant text-[11px] font-bold">
                          {task.team?.name || 'General'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            task.status === 'Completed' ? 'bg-emerald-400' : task.status === 'In Progress' ? 'bg-amber-400' : 'bg-outline'
                          }`} />
                          <span className="text-body-sm text-on-surface">{task.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          task.priority === 'High' ? 'bg-error/10 text-error' : task.priority === 'Medium' ? 'bg-secondary-container/15 text-secondary' : 'bg-surface-container-highest text-on-surface-variant'
                        }`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-body-sm text-on-surface-variant">
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleEditTask(task)}
                            className="p-1.5 hover:bg-white/10 text-on-surface-variant hover:text-on-surface rounded transition-colors"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1.5 hover:bg-white/10 text-on-surface-variant hover:text-error rounded transition-colors"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(kanbanColumns).map(([colName, colTasks]) => (
            <div key={colName} className="glass-panel p-4 rounded-3xl flex flex-col space-y-4 min-h-[450px]">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <h4 className="font-bold text-on-surface text-sm">{colName}</h4>
                <span className="text-xs px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant">
                  {colTasks.length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1 max-h-[60vh]">
                {colTasks.length === 0 ? (
                  <div className="text-center py-8 text-xs text-on-surface-variant italic">No tasks in this column.</div>
                ) : (
                  colTasks.map((task) => (
                    <div key={task.id} className="glass-card p-4 rounded-xl space-y-3 border border-white/5 relative group/card">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h5 className="font-semibold text-sm text-on-surface line-clamp-1">{task.title}</h5>
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                            task.priority === 'High' ? 'bg-error/15 text-error' : task.priority === 'Medium' ? 'bg-secondary-container/15 text-secondary' : 'bg-surface-container-highest text-on-surface-variant'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                        {task.description && (
                          <p className="text-xs text-on-surface-variant mt-1 line-clamp-2">{task.description}</p>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-on-surface-variant pt-2 border-t border-white/5">
                        <span className="px-1.5 py-0.5 rounded bg-surface-container-highest font-bold">
                          {task.team?.name || 'General'}
                        </span>
                        <span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No due date'}</span>
                      </div>

                      {task.assignee && (
                        <div className="text-[10px] text-on-surface-variant flex items-center gap-1.5 pt-1">
                          <span className="material-symbols-outlined text-[12px]">person</span>
                          <span>{task.assignee.name}</span>
                        </div>
                      )}

                      {/* Kanban Cards Quick Action Bar */}
                      <div className="flex items-center justify-between pt-2">
                        {/* Status Shift Arrows */}
                        <div className="flex gap-1.5">
                          {colName !== 'Todo' && (
                            <button
                              onClick={() => handleUpdateStatus(task, colName === 'Completed' ? 'In Progress' : 'Todo')}
                              className="p-1 hover:bg-white/10 text-on-surface-variant hover:text-on-surface rounded"
                              title="Move back"
                            >
                              <span className="material-symbols-outlined text-[14px]">arrow_back</span>
                            </button>
                          )}
                          {colName !== 'Completed' && (
                            <button
                              onClick={() => handleUpdateStatus(task, colName === 'Todo' ? 'In Progress' : 'Completed')}
                              className="p-1 hover:bg-white/10 text-on-surface-variant hover:text-on-surface rounded"
                              title="Move forward"
                            >
                              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                            </button>
                          )}
                        </div>

                        {/* Edit / Delete */}
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleEditTask(task)}
                            className="p-1 hover:bg-white/10 text-on-surface-variant hover:text-on-surface rounded"
                          >
                            <span className="material-symbols-outlined text-[14px]">edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1 hover:bg-white/10 text-on-surface-variant hover:text-error rounded"
                          >
                            <span className="material-symbols-outlined text-[14px]">delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Dialog */}
      <TaskModal
        isOpen={isModalOpen}
        task={selectedTask}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
      />
    </div>
  );
};

export default Tasks;
