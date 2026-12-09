import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg';
}

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  const padClass = padding === 'sm' ? 'p-4' : padding === 'lg' ? 'p-6 sm:p-7' : 'p-5 sm:p-6';

  return (
    <div
      className={`rounded-2xl border border-[#E2DDD0] bg-white shadow-[0_1px_3px_rgba(15,61,36,0.05)] transition-shadow duration-200 hover:shadow-[0_4px_14px_rgba(15,61,36,0.08)] ${padClass} ${className}`}
    >
      {children}
    </div>
  );
}
