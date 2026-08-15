import React from 'react';

interface PageHeaderProps {
  badge?: string;
  title: string;
  subtitle?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ badge, title, subtitle }) => {
  return (
    <div className="bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] border-b border-[#E5E5E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {badge && (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B43A3A]/10 text-[#B43A3A] text-xs font-semibold tracking-wide uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B43A3A] animate-pulse" />
            {badge}
          </span>
        )}
        <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B0B0B] tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 max-w-3xl text-sm sm:text-base text-[#555555] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
