import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Sidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();
  
  const navItems = [
    { name: 'Dashboard', path: '/', icon: 'dashboard' },
    { name: 'Teams', path: '/teams', icon: 'groups' },
    { name: 'Tasks', path: '/tasks', icon: 'assignment' }
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-low shadow-sm z-40 hidden md:flex flex-col py-margin-desktop border-r border-white/5">
        <div className="px-8 mb-10">
          <h1 className="text-headline-md font-headline-md font-bold text-on-surface">TaskMaster Pro</h1>
          <p className="text-label-md font-label-md text-on-primary-container uppercase tracking-widest mt-1">Enterprise Tier</p>
        </div>
        
        <nav className="flex-grow px-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-lg font-body-md transition-all duration-200 ${
                isActive(item.path)
                  ? 'text-primary font-bold border-r-2 border-primary bg-surface-container-high'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: `'FILL' ${isActive(item.path) ? 1 : 0}` }}>
                {item.icon}
              </span>
              <span className="text-label-md font-label-md">{item.name}</span>
            </Link>
          ))}
        </nav>
        
        <div className="px-4 space-y-2 border-t border-white/5 pt-6 mt-auto">
          <button
            onClick={logout}
            className="w-full flex items-center gap-4 px-4 py-2 rounded-lg text-on-surface-variant font-body-md hover:bg-surface-container-high transition-colors text-left"
          >
            <span className="material-symbols-outlined">logout</span>
            <span className="text-label-md font-label-md">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Bar */}
      <footer className="md:hidden flex justify-around items-center h-16 bg-surface-container-low border-t border-white/5 px-4 fixed bottom-0 left-0 w-full z-50">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex flex-col items-center gap-1 ${
              isActive(item.path) ? 'text-primary font-bold' : 'text-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: `'FILL' ${isActive(item.path) ? 1 : 0}` }}>
              {item.icon}
            </span>
            <span className="text-[10px] font-label-md">{item.name}</span>
          </Link>
        ))}
        <button
          onClick={logout}
          className="flex flex-col items-center gap-1 text-on-surface-variant"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="text-[10px] font-label-md">Logout</span>
        </button>
      </footer>
    </>
  );
};

export default Sidebar;
