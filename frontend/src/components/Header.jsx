import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../utils/api.js';
import { Link } from 'react-router-dom';

const Header = ({ searchVal, onSearchChange }) => {
  const { user } = useAuth();
  const [reminders, setReminders] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const fetchReminders = async () => {
    try {
      const res = await api.get('/tasks/reminders');
      setReminders(res.data.reminders || []);
    } catch (err) {
      console.error('Failed to fetch reminders', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchReminders();
      // Poll every 60 seconds
      const interval = setInterval(fetchReminders, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <header className="flex justify-between items-center h-16 px-6 md:px-margin-desktop sticky top-0 z-30 w-full bg-surface/10 backdrop-blur-xl border-b border-white/10">
      {/* Search Bar */}
      <div className="flex items-center flex-1 max-w-xl">
        <div className="relative w-full group">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px] select-none">
            search
          </span>
          <input
            type="text"
            placeholder="Search tasks, teams..."
            value={searchVal || ''}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            className="w-full bg-surface-container-low border-none rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary/20 transition-all text-on-surface outline-none"
          />
        </div>
      </div>

      {/* Right Items */}
      <div className="flex items-center gap-4 ml-6 relative" ref={dropdownRef}>
        {/* Notifications Icon (Reminders trigger) */}
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="p-2 rounded-full hover:bg-surface-container-high transition-colors relative text-on-surface-variant hover:text-primary"
        >
          <span className="material-symbols-outlined">notifications</span>
          {reminders.length > 0 && (
            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-error rounded-full ring-2 ring-background animate-pulse"></span>
          )}
        </button>

        {/* Reminders Dropdown */}
        {showDropdown && (
          <div className="absolute right-0 md:right-4 top-12 w-80 glass-panel rounded-2xl shadow-2xl p-4 z-50 text-left border border-white/10 max-h-96 overflow-y-auto custom-scrollbar">
            <h4 className="font-bold text-on-surface mb-2 flex items-center justify-between">
              <span>Task Reminders</span>
              <span className="text-[11px] font-normal px-2 py-0.5 rounded bg-error/20 text-error">
                {reminders.length} Due Soon
              </span>
            </h4>
            
            <div className="divide-y divide-white/5 mt-3">
              {reminders.length === 0 ? (
                <p className="text-sm text-on-surface-variant py-4 text-center">No upcoming tasks due in the next 3 days.</p>
              ) : (
                reminders.map((task) => (
                  <div key={task.id} className="py-3 first:pt-0 last:pb-0">
                    <Link to="/tasks" onClick={() => setShowDropdown(false)} className="hover:underline">
                      <p className="text-sm font-semibold text-on-surface line-clamp-1">{task.title}</p>
                    </Link>
                    <div className="flex justify-between items-center mt-1 text-[11px] text-on-surface-variant">
                      <span>Team: {task.team?.name || 'General'}</span>
                      <span className="text-error font-bold">
                        {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* User Info */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-semibold text-on-surface">{user?.name}</span>
            <span className="text-[10px] text-on-surface-variant">{user?.email}</span>
          </div>
          <div className="h-8 w-8 rounded-full bg-primary-container flex items-center justify-center border border-white/20 ml-2 shadow-inner select-none">
            <span className="text-xs font-bold text-primary">{getInitials(user?.name)}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
