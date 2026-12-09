import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useTranslation } from '../../hooks/useTranslation';
import type { TrendBucketPoint } from '../../services/mandi/mandiService';
import { formatNumber } from '../../utils/formatters';

export function ArrivalsChart({
  data,
  height = 240,
}: {
  data: TrendBucketPoint[];
  height?: number;
}) {
  const { language, t } = useTranslation();

  if (data.length === 0) return null;

  return (
    <div
      role="region"
      style={{ width: '100%', height }}
      aria-label={t('insights.chartArrivalsTitle')}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD0" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#4B5563' }} />
          <YAxis tick={{ fontSize: 12, fill: '#4B5563' }} width={58} />
          <Tooltip
            formatter={(value: unknown) =>
              typeof value === 'number'
                ? `${formatNumber(value, language)} ${t('common.quintal')}`
                : ''
            }
            contentStyle={{
              borderRadius: '12px',
              borderColor: '#D5CEBE',
              fontSize: '13px',
            }}
          />
          <Bar
            dataKey="arrivalsQuintals"
            name={t('common.arrivals')}
            fill="#15803D"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
