import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, User, X, CheckCircle2, AlertTriangle, Info, Sun, Moon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const NOTIFICATIONS = [
  {
    id: 1,
    type: 'alert',
    title: 'High-Risk Case Detected',
    body: 'Patient WSI #A2241 flagged as HIGH risk. Immediate review recommended.',
    time: '2m ago',
  },
  {
    id: 2,
    type: 'info',
    title: 'New Prediction Complete',
    body: 'MIL inference for Patient #PT-0391 finished. Probability: 0.82.',
    time: '15m ago',
  },
  {
    id: 3,
    type: 'success',
    title: 'Report Generated',
    body: 'PDF report for Patient Ravi Kumar exported successfully.',
    time: '1h ago',
  },
  {
    id: 4,
    type: 'info',
    title: 'AI Model Active',
    body: 'CLAM v2.1.0 inference service is running and healthy.',
    time: '2h ago',
  },
];

export interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const { doctor } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState<number[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close notification panel when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [notifOpen]);

  const unreadCount = NOTIFICATIONS.filter(n => !readIds.includes(n.id)).length;

  const markAllRead = () => setReadIds(NOTIFICATIONS.map(n => n.id));

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-14 px-4 sm:px-6 bg-[#EBF2EF]/95 dark:bg-[#0F1923]/95 backdrop-blur-md text-slate-900 dark:text-slate-100 border-b border-[#CFDDD7] dark:border-slate-800 shadow-xs transition-colors">
      {/* Left side: Drawer menu button only */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onToggleSidebar}
          className="p-2 -ml-2 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-[#DCE9E4] dark:hover:bg-slate-800 hover:text-[#0B7A69] transition"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Right side: Theme toggle, notifications, and doctor profile */}
      <div className="flex items-center gap-1.5 sm:gap-3">

        {/* Dark / Light Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#DCE9E4] dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:brightness-95 transition text-xs font-semibold"
          aria-label="Toggle dark or light mode"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-700" />}
          <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(prev => !prev)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-[#0B7A69] hover:bg-[#DCE9E4] dark:hover:bg-slate-800 rounded-xl transition relative"
            aria-label="Clinical notifications"
            title="Clinical Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-[#0D8A74] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#F3F7F5] dark:bg-[#131F2A] rounded-2xl shadow-xl border border-[#D4E1DC] dark:border-slate-700 z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#D4E1DC] dark:border-slate-800 bg-[#E6EFEA] dark:bg-[#0F1923]">
                <span className="text-sm font-bold text-slate-800 dark:text-white">Notifications</span>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-[11px] text-[#0D8A74] dark:text-emerald-400 hover:underline font-medium"
                    >
                      Mark all read
                    </button>
                  )}
                  <button onClick={() => setNotifOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-[#E2ECE8] dark:divide-slate-800">
                {NOTIFICATIONS.map(n => {
                  const isRead = readIds.includes(n.id);
                  return (
                    <div
                      key={n.id}
                      onClick={() => setReadIds(prev => [...prev, n.id])}
                      className={`flex gap-3 px-4 py-3 cursor-pointer transition hover:bg-[#E9F1EE] dark:hover:bg-slate-800/60 ${isRead ? 'opacity-60' : ''}`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {n.type === 'alert' && <AlertTriangle className="w-4 h-4 text-rose-500" />}
                        {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-teal-500" />}
                        {n.type === 'info' && <Info className="w-4 h-4 text-blue-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{n.title}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{n.body}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                      </div>
                      {!isRead && <span className="mt-1.5 w-2 h-2 rounded-full bg-teal-500 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              <div className="px-4 py-2 bg-[#E6EFEA] dark:bg-[#0F1923] border-t border-[#D4E1DC] dark:border-slate-800 text-center">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Clinical AI Notification Centre</span>
              </div>
            </div>
          )}
        </div>

        <div className="h-5 w-px bg-[#CFDDD7] dark:bg-slate-700 hidden sm:block" />

        {/* Doctor Identity */}
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 pl-1 rounded-xl p-1 hover:bg-[#DCE9E4] dark:hover:bg-slate-800 active:scale-95 transition text-left"
          title="Open Doctor Profile"
          aria-label="Doctor Profile"
        >
          <div className="w-8 h-8 rounded-full bg-[#C3DDD5] dark:bg-emerald-500/20 border border-[#0D8A74]/30 flex items-center justify-center text-[#0B7A69] dark:text-emerald-300 font-bold text-xs">
            {doctor?.name
              ? doctor.name
                  .split(' ')
                  .map(n => n[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase()
              : <User className="w-4 h-4" />}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-semibold text-[#111D2C] dark:text-white leading-tight">
              {doctor?.name || 'Dr. Physician'}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
              {doctor?.qualification || doctor?.specialization || 'Attending Pathologist'}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
};
