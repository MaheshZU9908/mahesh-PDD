import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Microscope,
  History,
  FileText,
  UserCheck,
  LogOut,
  X,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const { info } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    onClose(); // close sidebar first on mobile
    await logout();
    info('You have been signed out.');
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Patients', path: '/patients', icon: <Users className="w-4 h-4" /> },
    { label: 'New Prediction', path: '/predictions/new', icon: <Microscope className="w-4 h-4" />, highlight: true },
    { label: 'Prediction History', path: '/predictions', icon: <History className="w-4 h-4" /> },
    { label: 'Reports', path: '/reports', icon: <FileText className="w-4 h-4" /> },
    { label: 'Doctor Profile', path: '/profile', icon: <UserCheck className="w-4 h-4" /> },
  ];

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs"
          onClick={onClose}
        />
      )}

      {/* Slide-over Drawer (hidden by default) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#ECF3F0] dark:bg-[#0F1923] text-slate-700 dark:text-slate-200 border-r border-[#CFDDD7] dark:border-slate-800 shadow-2xl flex flex-col transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between h-14 px-5 border-b border-[#CFDDD7] dark:border-slate-800 bg-[#E1ECE8] dark:bg-[#0B1218]">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#0D8A74] text-white font-black text-sm">
              P
            </div>
            <div>
              <div className="text-sm font-bold text-[#111D2C] dark:text-white tracking-tight">PathoAI</div>
              <div className="text-[10px] text-[#0D8A74] dark:text-emerald-400 font-semibold tracking-tight">CLINICAL MIL</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-lg"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Clinical Menu
          </div>

          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#0D8A74] text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-[#DCE9E4] dark:hover:bg-slate-800 hover:text-[#0B7A69] dark:hover:text-emerald-300'
                }`
              }
            >
              <span className="shrink-0">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition mt-4"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="p-3 mx-3 mb-3 rounded-xl bg-[#E1ECE8] dark:bg-[#131F2A] border border-[#CFDDD7] dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
          <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-semibold mb-1 text-[10px] uppercase">
            <ShieldAlert className="w-3.5 h-3.5" />
            Decision Support
          </div>
          Not a standalone diagnosis. Always correlate with IHC and histology review.
        </div>
      </aside>
    </>
  );
};
