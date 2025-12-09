

import React from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  MessageSquare, 
  BarChart3, 
  FileOutput, 
  Settings, 
  Menu,
  X,
  BrainCircuit,
  LogOut,
  Terminal,
  Search,
  UserCircle,
  Briefcase,
  FileSearch
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { SmartSearch } from './SmartSearch';

export const Layout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { styles, mode } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const allNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin'] },
    { path: '/resume-analyzer', label: 'Resume Ranker', icon: FileText, roles: ['admin'] },
    { path: '/deep-dive', label: 'Deep Dive Analytics', icon: Search, roles: ['admin'] },
    { path: '/interview', label: 'AI Interviewer', icon: MessageSquare, roles: ['admin'] },
    { path: '/analytics', label: 'Admin Analytics', icon: BarChart3, roles: ['admin'] },
    { path: '/reports', label: 'Candidate Reports', icon: FileOutput, roles: ['admin'] },
    { path: '/ops', label: 'DevOps Console', icon: Terminal, roles: ['admin'] },
    // User Routes
    { path: '/jobs', label: 'Find Jobs', icon: Briefcase, roles: ['user'] },
    { path: '/portal', label: 'My Application', icon: UserCircle, roles: ['user'] },
    { path: '/my-resume', label: 'Resume Scorer', icon: FileSearch, roles: ['user'] },
    // Shared
    { path: '/settings', label: 'Settings', icon: Settings, roles: ['admin', 'user'] },
  ];

  // Filter based on user role
  const navItems = allNavItems.filter(item => user && item.roles.includes(user.role));

  return (
    <div className={`flex h-screen overflow-hidden ${mode === 'dark' ? 'dark bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Sidebar */}
      <aside 
        className={`
          ${isSidebarOpen ? 'w-64' : 'w-20'} 
          transition-all duration-300 ease-in-out
          flex flex-col shadow-xl z-20
          ${styles.sidebarBg} text-white
        `}
      >
        <div className="flex items-center justify-between p-4 h-16 border-b border-white/10">
          <div className={`flex items-center gap-2 ${!isSidebarOpen && 'justify-center w-full'}`}>
            <BrainCircuit className={`h-8 w-8 ${mode === 'dark' ? 'text-white' : 'text-white/80'}`} />
            {isSidebarOpen && <span className="font-bold text-lg tracking-tight">TalentBrain</span>}
          </div>
          {isSidebarOpen && (
            <button onClick={() => setIsSidebarOpen(false)} className="text-white/60 hover:text-white">
              <X size={20} />
            </button>
          )}
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            // Dynamic Active Class
            const activeClass = mode === 'dark' ? 'bg-white/20 text-white shadow-md' : 'bg-white/10 text-white shadow-md';
            const inactiveClass = 'text-white/60 hover:bg-white/5 hover:text-white';

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`
                  flex items-center gap-3 px-3 py-3 rounded-lg transition-colors
                  ${isActive ? activeClass : inactiveClass}
                  ${!isSidebarOpen && 'justify-center'}
                `}
              >
                <Icon size={20} />
                {isSidebarOpen && <span className="font-medium">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {!isSidebarOpen && (
          <div className="p-3 flex justify-center flex-col gap-2">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-white/60 hover:bg-white/10 rounded-lg">
              <Menu size={20} />
            </button>
          </div>
        )}
        
        {isSidebarOpen && (
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-2">
               <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-slate-900 bg-white`}>
                    {user?.name.charAt(0) || 'U'}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-medium truncate">{user?.name}</p>
                    <p className="text-xs text-white/50 truncate capitalize">{user?.role}</p>
                  </div>
               </div>
               <button onClick={handleLogout} className="text-white/60 hover:text-white" title="Logout">
                 <LogOut size={16} />
               </button>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className={`flex-1 flex flex-col overflow-hidden ${mode === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
        <header className={`h-16 flex items-center justify-between px-6 shadow-sm z-10 border-b ${
          mode === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center gap-6 w-full">
              <h1 className={`text-xl font-semibold shrink-0 min-w-[150px] ${mode === 'dark' ? 'text-white' : 'text-slate-800'}`}>
                {navItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}
              </h1>
              
              {/* Smart RAG Search Bar (Only for Admins) */}
              {user?.role === 'admin' && (
                <div className="flex-1 max-w-xl">
                   <SmartSearch apiKey={process.env.API_KEY || ''} />
                </div>
              )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
             <span className={`px-3 py-1 text-xs font-medium rounded-full flex items-center gap-1 ${
               mode === 'dark' ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'
             }`}>
               <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
               System Operational
             </span>
             <span className={`text-sm ${mode === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>v2.2.0</span>
          </div>
        </header>

        <div className={`flex-1 overflow-y-auto p-6 ${mode === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};