import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5CEBE] bg-[#FAF9F5] px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#15803D]">
        {icon}
      </div>
      <h2 className="mt-4 text-lg font-semibold text-[#1E2522]">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-[#4B5563]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
