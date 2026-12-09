import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { formatPctChange } from '../../utils/formatters';

export function PriceChangePill({ current, previous }: { current: number; previous: number }) {
  const { direction, formatted } = formatPctChange(current, previous);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        direction === 'up'
          ? 'bg-[#DCFCE7] text-[#14532D]'
          : direction === 'down'
            ? 'bg-rose-50 text-rose-800'
            : 'bg-stone-100 text-stone-700'
      }`}
    >
      {direction === 'up' && <TrendingUp className="h-3 w-3" aria-hidden="true" />}
      {direction === 'down' && <TrendingDown className="h-3 w-3" aria-hidden="true" />}
      {direction === 'flat' && <Minus className="h-3 w-3" aria-hidden="true" />}
      {formatted}
    </span>
  );
}
