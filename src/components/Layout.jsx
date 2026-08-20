import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useState } from 'react';
import {
  Music, Home, FolderOpen, Library, Settings, LogOut,
  Plus, Menu, X, Mic, Upload, MessageSquare, Sparkles
} from 'lucide-react';
import { logout } from '../lib/storage';

export default function Layout({ user, setUser }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const handleLogout = () => {
    logout();
    setUser(null);
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: Home, label: 'Dashboard' },
    { to: '/library', icon: Library, label: 'Library' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-dark-950 text-dark-100 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-dark-900 border-r border-dark-800 transition-all duration-300 flex flex-col`}>
        {/* Logo */}
        <div className="h-16 border-b border-dark-800 flex items-center px-4">
          {sidebarOpen ? (
            <div className="flex items-center gap-2 w-full">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg">WaveNote AI</span>
            </div>
          ) : (
            <div className="w-full flex justify-center">
              <Sparkles className="w-6 h-6 text-accent" />
            </div>
          )}
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                  isActive
                    ? 'bg-accent/20 text-accent'
                    : 'text-dark-400 hover:bg-dark-800 hover:text-dark-100'
                } ${!sidebarOpen ? 'justify-center' : ''}`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </NavLink>
          ))}

          {sidebarOpen && (
            <>
              <div className="my-4 border-t border-dark-800" />
              <p className="px-3 text-xs font-semibold text-dark-500 uppercase tracking-wider mb-2">Projects</p>
              <NavLink
                to="/"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-dark-400 hover:bg-dark-800 hover:text-dark-100 transition-all duration-200"
              >
                <FolderOpen className="w-4 h-4" />
                <span className="text-sm">Midnight Sessions EP</span>
              </NavLink>
            </>
          )}
        </nav>

        {/* User Section */}
        <div className="border-t border-dark-800 p-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent/30 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-semibold text-accent">{user?.name?.[0] || 'U'}</span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <button onClick={handleLogout} className="text-xs text-dark-500 hover:text-red-400 transition-colors flex items-center gap-1">
                  <LogOut className="w-3 h-3" /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 border-b border-dark-800 bg-dark-900/50 backdrop-blur-sm flex items-center justify-between px-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-dark-800 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-dark rounded-lg text-sm font-medium transition-all duration-200 shadow-lg shadow-accent/20">
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
