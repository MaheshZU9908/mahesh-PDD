import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Microscope, History, FileText } from 'lucide-react';

export const BottomNav: React.FC = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none px-0 sm:px-4 sm:pb-2.5">
      <div className="pointer-events-auto max-w-md mx-auto bg-[#0D2B27]/95 dark:bg-[#0D1A24]/95 backdrop-blur-md border-t sm:border border-[#1A4D45] dark:border-slate-800 sm:rounded-2xl shadow-[0_-6px_28px_rgba(9,31,28,0.35)] px-2 py-1 transition-colors">
        <div className="flex items-center justify-around h-14 py-0.5">
          {/* Home */}
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isActive ? 'text-emerald-300 font-bold' : 'text-[#9AB9B3] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`px-2.5 py-1 rounded-xl transition-all ${isActive ? 'bg-emerald-400/20' : ''}`}>
                  <LayoutDashboard className="w-4 h-4" />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight">Home</span>
              </>
            )}
          </NavLink>

          {/* Patients */}
          <NavLink
            to="/patients"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isActive ? 'text-emerald-300 font-bold' : 'text-[#9AB9B3] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`px-2.5 py-1 rounded-xl transition-all ${isActive ? 'bg-emerald-400/20' : ''}`}>
                  <Users className="w-4 h-4" />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight">Patients</span>
              </>
            )}
          </NavLink>

          {/* Center Scan Pill */}
          <NavLink
            to="/predictions/new"
            className="flex flex-col items-center justify-center flex-1 relative -top-2.5 group"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-[#07211E] flex items-center justify-center shadow-lg shadow-emerald-500/30 ring-4 ring-[#0D2B27] dark:ring-[#0D1A24] group-active:scale-95 transition-transform">
              <Microscope className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-300 mt-0.5">Scan</span>
          </NavLink>

          {/* Reports */}
          <NavLink
            to="/reports"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isActive ? 'text-emerald-300 font-bold' : 'text-[#9AB9B3] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`px-2.5 py-1 rounded-xl transition-all ${isActive ? 'bg-emerald-400/20' : ''}`}>
                  <FileText className="w-4 h-4" />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight">Reports</span>
              </>
            )}
          </NavLink>

          {/* History */}
          <NavLink
            to="/predictions"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isActive ? 'text-emerald-300 font-bold' : 'text-[#9AB9B3] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`px-2.5 py-1 rounded-xl transition-all ${isActive ? 'bg-emerald-400/20' : ''}`}>
                  <History className="w-4 h-4" />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight">History</span>
              </>
            )}
          </NavLink>
        </div>
      </div>
    </nav>
  );
};
