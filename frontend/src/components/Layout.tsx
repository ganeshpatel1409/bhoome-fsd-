import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, 
  Home, 
  FileText, 
  ShieldAlert, 
  Globe, 
  PlusCircle, 
  Menu, 
  PanelLeftClose, 
  PanelLeftOpen, 
  User as UserIcon,
  X
} from 'lucide-react';
import { APP_NAME, APP_SUBTITLE } from '../constants/branding';
import logoSvg from '../assets/logo.svg';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Collapsible Sidebar State with localStorage persistence
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    const saved = localStorage.getItem('sidebarOpen');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Mobile drawer overlay state
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('sidebarOpen', JSON.stringify(isSidebarOpen));
  }, [isSidebarOpen]);

  // Keyboard shortcut Ctrl+B / Cmd+B to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate('/app');
  };

  // Helper for active navigation link
  const isActive = (path: string) => location.pathname === path;

  // Extract initials for collapsed user avatar
  const getUserInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.split('_');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      
      {/* Mobile Drawer Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 z-40 md:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Component */}
      <aside 
        className={`bg-bhoome-navy text-white flex flex-col shadow-2xl z-30 transition-[width,transform] duration-300 ease-in-out shrink-0 ${
          isSidebarOpen ? 'w-64' : 'w-20'
        } ${
          isMobileOpen ? 'translate-x-0 fixed inset-y-0 left-0 w-64 z-50' : 'max-md:-translate-x-full max-md:fixed max-md:inset-y-0 max-md:left-0'
        }`}
      >
        {/* Sidebar Header with Logo & Toggle Button */}
        <div className="p-4 border-b border-slate-700/80 flex items-center justify-between min-h-[73px]">
          {isSidebarOpen ? (
            <button 
              type="button"
              onClick={handleLogoClick} 
              title="Back to Home Dashboard (Ctrl+B to collapse)"
              className="flex items-center gap-3 hover:opacity-85 transition-all cursor-pointer group text-left flex-1 overflow-hidden"
            >
              <img src={logoSvg} alt={`${APP_NAME} Logo`} className="h-10 w-10 shrink-0 drop-shadow-md group-hover:scale-105 transition-transform" />
              <div className="flex flex-col truncate">
                <h1 className="text-2xl font-black tracking-tight text-white leading-none group-hover:text-bhoome-green transition-colors">
                  {APP_NAME}
                </h1>
                <p className="text-[9px] text-slate-300 mt-1 uppercase tracking-wider font-semibold truncate">
                  {APP_SUBTITLE}
                </p>
              </div>
            </button>
          ) : (
            <button 
              type="button"
              onClick={handleLogoClick} 
              title="BhooME — Back to Home Dashboard"
              className="mx-auto flex items-center justify-center p-1 rounded-lg hover:opacity-85 transition-opacity"
            >
              <img src={logoSvg} alt={`${APP_NAME} Logo`} className="h-9 w-9 drop-shadow-md hover:scale-105 transition-transform" />
            </button>
          )}

          {/* Desktop Toggle Button */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label="Toggle sidebar"
            title={isSidebarOpen ? "Collapse Sidebar (Ctrl+B)" : "Expand Sidebar (Ctrl+B)"}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-bhoome-green/50 hidden md:block"
          >
            {isSidebarOpen ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors md:hidden"
          >
            <X size={20} />
          </button>
        </div>
        
        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
          
          {/* 1. Dashboard */}
          <Link 
            to="/app" 
            title={!isSidebarOpen ? "Dashboard" : undefined}
            onClick={() => setIsMobileOpen(false)}
            className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl transition text-sm font-semibold ${
              isActive('/app') 
                ? 'bg-bhoome-green text-white shadow-md font-bold' 
                : 'text-slate-200 hover:text-white hover:bg-slate-800/90'
            } ${!isSidebarOpen ? 'justify-center px-0' : ''}`}
          >
            <Home size={20} className={isActive('/app') ? 'text-white' : 'text-bhoome-green shrink-0'} />
            {isSidebarOpen && <span className="truncate">Dashboard</span>}
          </Link>
          
          {/* 2. Universal GIS Map */}
          <Link 
            to="/app/admin/map" 
            title={!isSidebarOpen ? "Universal GIS Map" : undefined}
            onClick={() => setIsMobileOpen(false)}
            className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl transition text-sm font-semibold ${
              isActive('/app/admin/map') 
                ? 'bg-bhoome-green text-white shadow-md font-bold' 
                : 'text-slate-200 hover:text-white hover:bg-slate-800/90'
            } ${!isSidebarOpen ? 'justify-center px-0' : ''}`}
          >
            <Globe size={20} className={isActive('/app/admin/map') ? 'text-white' : 'text-bhoome-green shrink-0'} />
            {isSidebarOpen && <span className="truncate">Universal GIS Map</span>}
          </Link>

          {/* 3. Register Land Data (System Admin) */}
          {user?.role === 'System Admin' && (
            <Link 
              to="/app/admin/register" 
              title={!isSidebarOpen ? "Register Land Data" : undefined}
              onClick={() => setIsMobileOpen(false)}
              className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl transition text-sm font-semibold ${
                isActive('/app/admin/register') 
                  ? 'bg-bhoome-green text-white shadow-md font-bold' 
                  : 'text-slate-200 hover:text-white hover:bg-slate-800/90'
              } ${!isSidebarOpen ? 'justify-center px-0' : ''}`}
            >
              <PlusCircle size={20} className={isActive('/app/admin/register') ? 'text-white' : 'text-bhoome-green shrink-0'} />
              {isSidebarOpen && <span className="truncate">Register Land Data</span>}
            </Link>
          )}

          {/* 4. Officer Review Queue */}
          {user?.role !== 'Citizen' && (
            <Link 
              to="/app/review-queue" 
              title={!isSidebarOpen ? "Officer Review Queue" : undefined}
              onClick={() => setIsMobileOpen(false)}
              className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl transition text-sm font-semibold ${
                isActive('/app/review-queue') 
                  ? 'bg-bhoome-green text-white shadow-md font-bold' 
                  : 'text-slate-200 hover:text-white hover:bg-slate-800/90'
              } ${!isSidebarOpen ? 'justify-center px-0' : ''}`}
            >
              <FileText size={20} className={isActive('/app/review-queue') ? 'text-white' : 'text-bhoome-green shrink-0'} />
              {isSidebarOpen && <span className="truncate">Review Queue</span>}
            </Link>
          )}
        </nav>

        {/* User Account & Sign Out Section (Bottom) */}
        <div className="p-3 border-t border-slate-700/80 bg-slate-900/90">
          {isSidebarOpen ? (
            <div>
              <div className="flex items-center gap-2.5 mb-2.5">
                <div className="h-8 w-8 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center border border-emerald-500 shrink-0">
                  {getUserInitials(user?.username)}
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-white truncate">{user?.username}</div>
                  <div className="text-[10px] text-slate-400 font-semibold truncate">{user?.role}</div>
                </div>
              </div>
              <button 
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 text-xs font-bold text-red-400 hover:text-red-300 transition w-full py-1.5 px-2 rounded-lg hover:bg-slate-800/80"
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-1">
              <div 
                title={`${user?.username} (${user?.role})`}
                className="h-9 w-9 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center border border-emerald-500 shadow-sm"
              >
                {getUserInitials(user?.username)}
              </div>
              <button 
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-2 text-red-400 hover:text-red-300 hover:bg-slate-800 rounded-lg transition"
              >
                <LogOut size={18} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0 bg-map-pattern relative">
        <div className="absolute inset-0 map-overlay-light pointer-events-none z-0" />
        
        {/* Mobile Header Bar */}
        <div className="bg-bhoome-navy text-white px-4 py-3 flex items-center justify-between md:hidden border-b border-slate-700 shadow-sm z-10">
          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            className="p-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-slate-800"
          >
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <img src={logoSvg} alt={`${APP_NAME} Logo`} className="h-7 w-7" />
            <span className="font-black text-lg text-white">{APP_NAME}</span>
          </div>
          <div className="w-6" /> {/* Spacer */}
        </div>

        <div className="flex-1 overflow-auto p-6 md:p-8 relative z-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
