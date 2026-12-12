import React from 'react';
import { Outlet } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-[#E5EFEA] dark:bg-[#0B1218] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <Outlet />
    </div>
  );
};
