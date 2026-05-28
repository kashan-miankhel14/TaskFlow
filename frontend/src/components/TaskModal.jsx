import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';

const TaskModal = ({ task, isOpen, onClose, onSave, defaultTeamId }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Todo');
  const [dueDate, setDueDate] = useState('');
  const [teamId, setTeamId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  
  const [teams, setTeams] = useState([]);
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [error, setError] = useState('');

  // Fetch user's teams
  useEffect(() => {
    if (isOpen) {
      const fetchTeams = async () => {
        try {
          const res = await api.get('/teams');
          setTeams(res.data.teams || []);
        } catch (err) {
          console.error('Failed to fetch teams for task creation', err);
        }
      };
      fetchTeams();
    }
  }, [isOpen]);

  // Load task for editing or reset for creation
  useEffect(() => {
    if (isOpen) {
      if (task) {
        setTitle(task.title || '');
        setDescription(task.description || '');
        setPriority(task.priority || 'Medium');
        setStatus(task.status || 'Todo');
        setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
        setTeamId(task.teamId || '');
        setAssigneeId(task.assigneeId || '');
      } else {
        setTitle('');
        setDescription('');
        setPriority('Medium');
        setStatus('Todo');
        setDueDate('');
        setTeamId(defaultTeamId || '');
        setAssigneeId('');
      }
      setError('');
    }
  }, [isOpen, task, defaultTeamId]);

  // Fetch team members when teamId changes
  useEffect(() => {
    if (teamId) {
      const fetchMembers = async () => {
        setLoadingMembers(true);
        try {
          const res = await api.get(`/teams/${teamId}/members`);
          setMembers(res.data.members || []);
        } catch (err) {
          console.error('Failed to fetch team members', err);
          setMembers([]);
        } finally {
          setLoadingMembers(false);
        }
      };
      fetchMembers();
    } else {
      setMembers([]);
    }
  }, [teamId]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    if (!teamId) {
      setError('Please select a team.');
      return;
    }

    const payload = {
      title,
      description,
      priority,
      status,
      dueDate: dueDate || null,
      teamId: parseInt(teamId, 10),
      assigneeId: assigneeId ? parseInt(assigneeId, 10) : null
    };

    try {
      if (task) {
        // Edit Task
        const res = await api.put(`/tasks/${task.id}`, payload);
        onSave(res.data.task);
      } else {
        // Create Task
        const res = await api.post('/tasks', payload);
        onSave(res.data.task);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save task.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-2xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-8 py-6 flex items-center justify-between border-b border-white/5 bg-white/5">
          <div>
            <h3 className="text-headline-md font-headline-md text-on-surface">
              {task ? 'Edit Task' : 'Create New Task'}
            </h3>
            <p className="text-label-md font-label-md text-on-surface-variant">
              Configure details for your project milestone
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-on-surface-variant">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto p-8 custom-scrollbar space-y-6">
          {error && (
            <div className="p-4 bg-error/10 border border-error/20 rounded-xl text-error text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold text-primary uppercase tracking-widest block">Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Finalize Cloud Infrastructure Migration"
              className="w-full bg-surface-container-low border-b-2 border-outline-variant focus:border-primary px-0 py-2 text-headline-md font-headline-md text-on-surface placeholder:text-on-surface-variant/30 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-primary uppercase tracking-widest block">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed objectives and key results..."
              rows="3"
              className="w-full bg-surface-container-low border border-white/10 rounded-xl p-4 text-body-md text-on-surface placeholder:text-on-surface-variant/30 focus:ring-2 focus:ring-primary/20 outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Team Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-primary uppercase tracking-widest block">Team</label>
              <select
                value={teamId}
                onChange={(e) => {
                  setTeamId(e.target.value);
                  setAssigneeId('');
                }}
                disabled={!!task || !!defaultTeamId}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl p-3 text-on-surface focus:ring-2 focus:ring-primary/20 outline-none"
              >
                <option value="">Select a team</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            {/* Assignee Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-primary uppercase tracking-widest block">Assignee</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                disabled={!teamId || loadingMembers}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl p-3 text-on-surface focus:ring-2 focus:ring-primary/20 outline-none disabled:opacity-50"
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.email})</option>
                ))}
              </select>
              {loadingMembers && <span className="text-xs text-on-surface-variant animate-pulse">Loading members...</span>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Priority */}
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-primary uppercase tracking-widest block">Priority</label>
              <div className="flex p-1 bg-surface-container-lowest border border-white/5 rounded-xl">
                {['Low', 'Medium', 'High'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`flex-grow py-2.5 rounded-lg text-sm font-bold transition-all ${
                      priority === p
                        ? 'bg-surface-container-high text-on-surface shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-primary uppercase tracking-widest block">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl p-2.5 text-on-surface focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>
          </div>

          {/* Status Selection (only for editing or status tweak) */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-primary uppercase tracking-widest block">Status</label>
            <div className="flex p-1 bg-surface-container-lowest border border-white/5 rounded-xl">
              {['Todo', 'In Progress', 'Completed'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`flex-grow py-2.5 rounded-lg text-sm font-bold transition-all ${
                    status === s
                      ? 'bg-surface-container-high text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-6 border-t border-white/5 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl font-bold text-on-surface-variant hover:text-on-surface hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-2.5 rounded-xl bg-secondary-container text-on-secondary-container font-bold shadow-lg shadow-secondary-container/20 hover:opacity-90 active:scale-95 transition-all"
            >
              {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default TaskModal;
