import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';
import TaskModal from '../components/TaskModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';

const Dashboard = ({ searchVal }) => {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Task modal controls
  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const teamsRes = await api.get('/teams');
      const tasksRes = await api.get('/tasks');
      setTeams(teamsRes.data.teams || []);
      setTasks(tasksRes.data.tasks || []);
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter tasks based on global search value
  const filteredTasks = tasks.filter((t) => {
    if (!searchVal) return true;
    const query = searchVal.toLowerCase();
    return (
      t.title.toLowerCase().includes(query) ||
      (t.description && t.description.toLowerCase().includes(query)) ||
      (t.team && t.team.name.toLowerCase().includes(query))
    );
  });

  // Calculate Metrics
  const activeTasks = tasks.filter(t => t.status !== 'Completed');
  const completedTasksCount = tasks.filter(t => t.status === 'Completed').length;
  const completionRate = tasks.length > 0 ? ((completedTasksCount / tasks.length) * 100).toFixed(1) : '100.0';

  const handleEditClick = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleCreateClick = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleSaveTask = (savedTask) => {
    // Refresh task list
    fetchData();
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

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="text-primary font-bold animate-pulse text-lg">Loading Enterprise Analytics...</div>
      </div>
    );
  }

  return (
    <div className="max-w-container-max-width mx-auto space-y-10 text-left">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-display-lg font-display-lg text-on-surface leading-tight">Dashboard Overview</h1>
          <p className="text-body-lg text-on-surface-variant mt-2">Real-time performance metrics and active directives.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleCreateClick}
            className="px-6 py-2.5 bg-secondary-container text-white rounded-lg text-label-md font-bold shadow-lg shadow-secondary-container/20 hover:opacity-90 active:scale-95 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">add</span> New Task
          </button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        {/* Active Tasks Card */}
        <div className="glass-card p-6 rounded-xl flex flex-col justify-between h-48 relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Active Tasks</p>
              <h2 className="text-display-lg font-display-lg text-on-surface mt-1">{activeTasks.length}</h2>
            </div>
            <div className="p-2 bg-primary/20 rounded-lg text-primary">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                assignment_turned_in
              </span>
            </div>
          </div>
          <div className="w-full mt-4">
            <svg className="sparkline" preserveAspectRatio="none" viewBox="0 0 100 40">
              <path d="M0,35 Q10,15 20,25 T40,10 T60,30 T80,5 T100,20" fill="none" stroke="#b9c7e4" strokeWidth="2" />
            </svg>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Active Teams Card */}
        <div className="glass-card p-6 rounded-xl flex flex-col justify-between h-48 relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Active Teams</p>
              <h2 className="text-display-lg font-display-lg text-secondary mt-1">{teams.length}</h2>
            </div>
            <div className="p-2 bg-secondary/20 rounded-lg text-secondary">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                groups
              </span>
            </div>
          </div>
          <div className="w-full mt-2">
            <svg className="sparkline" preserveAspectRatio="none" viewBox="0 0 100 40">
              <path d="M0,30 L15,20 L30,35 L50,15 L70,25 L85,10 L100,5" fill="none" stroke="#0052fe" strokeWidth="2" />
            </svg>
          </div>
        </div>

        {/* Completion Rate Card */}
        <div className="glass-card p-6 rounded-xl flex flex-col justify-between h-48 relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider">Completion Rate</p>
              <h2 className="text-display-lg font-display-lg text-tertiary mt-1">{completionRate}%</h2>
            </div>
            <div className="p-2 bg-tertiary/20 rounded-lg text-tertiary">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                analytics
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-grow bg-surface-container-highest h-2 rounded-full overflow-hidden">
              <div
                className="bg-tertiary h-full shadow-[0_0_12px_rgba(231,191,153,0.5)] transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <span className="text-label-md font-label-md text-on-surface select-none">Target: 90%</span>
          </div>
        </div>
      </div>

      {/* Your Teams Section */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-headline-md font-headline-md text-on-surface">Your Teams</h3>
          <Link to="/teams" className="text-label-md font-label-md text-primary hover:underline flex items-center gap-1">
            View All Teams <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {teams.slice(0, 3).map((team) => {
            // Count active tasks in this specific team
            const teamTasksCount = tasks.filter(t => t.teamId === team.id && t.status !== 'Completed').length;
            return (
              <div key={team.id} className="glass-card p-5 rounded-xl flex flex-col border border-white/5 group relative">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">terminal</span>
                  </div>
                  {team.creatorId === user?.id && (
                    <span className="bg-primary/10 text-primary border border-primary/20 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                      Creator
                    </span>
                  )}
                </div>
                <h4 className="text-body-md font-bold text-on-surface line-clamp-1">{team.name}</h4>
                <p className="text-label-md text-on-surface-variant mt-1">{teamTasksCount} Active Tasks</p>
                <div className="mt-6 flex justify-between items-center text-xs text-on-surface-variant">
                  <span>Creator: {team.creator?.name || 'You'}</span>
                </div>
              </div>
            );
          })}
          {/* Create New Team CTA Card */}
          <Link
            to="/teams"
            className="p-5 rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer group h-full text-center"
          >
            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-on-surface-variant">add</span>
            </div>
            <span className="text-label-md font-bold text-on-surface-variant group-hover:text-primary">
              Manage / Create Team
            </span>
          </Link>
        </div>
      </section>

      {/* Recent Tasks Section */}
      <section className="glass-card rounded-xl overflow-hidden mb-8">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-headline-md font-headline-md text-on-surface">Recent Tasks</h3>
        </div>
        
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
                    No tasks found. Create a new task or modify filters!
                  </td>
                </tr>
              ) : (
                filteredTasks.slice(0, 10).map((task) => (
                  <tr key={task.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`material-symbols-outlined text-[20px] select-none cursor-pointer ${
                            task.status === 'Completed' ? 'text-emerald-400 font-bold' : 'text-primary'
                          }`}
                          style={{ fontVariationSettings: `'FILL' ${task.status === 'Completed' ? 1 : 0}` }}
                          onClick={async () => {
                            // Quick status toggle Completion
                            const newStatus = task.status === 'Completed' ? 'Todo' : 'Completed';
                            try {
                              const res = await api.put(`/tasks/${task.id}`, { status: newStatus });
                              handleSaveTask(res.data.task);
                            } catch (err) {
                              console.error(err);
                            }
                          }}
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
                          onClick={() => handleEditClick(task)}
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
      </section>

      {/* Task Creation/Editing Modal */}
      <TaskModal
        isOpen={isModalOpen}
        task={selectedTask}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
      />
    </div>
  );
};

export default Dashboard;
