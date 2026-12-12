import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverable = false,
  ...props
}) => {
  return (
    <div
      className={`bg-[#F3F7F5] dark:bg-[#131F2A] text-slate-900 dark:text-slate-100 border border-[#D4E1DC] dark:border-slate-800 rounded-2xl shadow-sm p-5 transition-colors ${
        hoverable ? 'hover:border-[#B6CBC3] dark:hover:border-slate-700 hover:shadow-md transition duration-200' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
