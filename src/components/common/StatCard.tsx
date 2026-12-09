import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon?: ReactNode;
  trend?: {
    direction: 'up' | 'down' | 'flat';
    formatted: string;
  };
  highlight?: boolean;
}

export function StatCard({ label, value, subtext, icon, trend, highlight = false }: StatCardProps) {
  return (
    <div
      className={`rounded-2xl border p-5 transition-shadow duration-200 ${
        highlight
          ? 'border-[#15803D]/30 bg-gradient-to-br from-[#0F3D24] to-[#14532D] text-white shadow-md'
          : 'border-[#E2DDD0] bg-white text-[#1E2522] shadow-[0_1px_3px_rgba(15,61,36,0.05)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={`text-sm font-medium ${highlight ? 'text-emerald-100' : 'text-[#4B5563]'}`}>
          {label}
        </p>
        {icon && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              highlight ? 'bg-white/15 text-emerald-200' : 'bg-[#ECFDF5] text-[#15803D]'
            }`}
          >
            {icon}
          </span>
        )}
      </div>

      <p className="font-mono-num mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        {subtext && (
          <p className={`text-xs ${highlight ? 'text-emerald-100/90' : 'text-[#4B5563]'}`}>
            {subtext}
          </p>
        )}
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
              trend.direction === 'up'
                ? highlight
                  ? 'bg-emerald-400/20 text-emerald-100'
                  : 'bg-[#DCFCE7] text-[#14532D]'
                : trend.direction === 'down'
                  ? highlight
                    ? 'bg-rose-400/20 text-rose-100'
                    : 'bg-rose-50 text-rose-800'
                  : highlight
                    ? 'bg-white/15 text-white'
                    : 'bg-stone-100 text-stone-700'
            }`}
          >
            {trend.direction === 'up' && <TrendingUp className="h-3 w-3" aria-hidden="true" />}
            {trend.direction === 'down' && <TrendingDown className="h-3 w-3" aria-hidden="true" />}
            {trend.direction === 'flat' && <Minus className="h-3 w-3" aria-hidden="true" />}
            {trend.formatted}
          </span>
        )}
      </div>
    </div>
  );
}
