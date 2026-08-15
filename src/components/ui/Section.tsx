import React from 'react';
import { cn } from '../../utils/cn';

interface SectionProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'light' | 'white';
}

export const Section: React.FC<SectionProps> = ({ variant = 'white', className, children, ...rest }) => {
  const bg = variant === 'light' ? 'bg-[#F7F7F7]' : 'bg-white';
  return (
    <section className={cn(bg, 'py-10 sm:py-14 border-b border-[#E5E5E5]')} {...rest}>
      <div className={cn('max-w-7xl mx-auto px-4 sm:px-6 lg:px-8', className)}>{children}</div>
    </section>
  );
};
