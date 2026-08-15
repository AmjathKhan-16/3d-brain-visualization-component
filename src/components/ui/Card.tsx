import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'white' | 'gray';
}

export const Card: React.FC<CardProps> = ({ variant = 'white', className, children, ...rest }) => {
  const bg = variant === 'white' ? 'bg-white' : 'bg-[#F7F7F7]';
  return (
    <div
      className={cn(
        'rounded-2xl border p-4 sm:p-5 shadow-sm transition-all duration-200 cursor-pointer',
        bg,
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
};
