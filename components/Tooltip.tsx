import React, { ReactNode } from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: 'top' | 'bottom';
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ 
  content, 
  children, 
  position = 'top',
  className = '' 
}) => {
  const positionStyles = {
    top: 'bottom-full mb-2',
    bottom: 'top-full mt-2'
  };

  const arrowStyles = {
    top: 'before:top-full before:border-t-slate-800 before:border-b-transparent',
    bottom: 'before:bottom-full before:border-b-slate-800 before:border-t-transparent'
  };

  return (
    <div className={`group relative flex items-center justify-center ${className}`}>
      {children}
      <div className={`
        absolute ${positionStyles[position]} hidden group-hover:block 
        px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg 
        whitespace-nowrap shadow-xl z-50 animate-fadeIn pointer-events-none
        before:content-[''] before:absolute before:border-4 before:border-transparent before:border-x-transparent
        ${arrowStyles[position]}
        before:left-1/2 before:-translate-x-1/2
      `}>
        {content}
      </div>
    </div>
  );
};
