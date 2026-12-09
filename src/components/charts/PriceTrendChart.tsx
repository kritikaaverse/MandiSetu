import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTranslation } from '../../hooks/useTranslation';
import type { TrendBucketPoint } from '../../services/mandi/mandiService';
import { formatINR } from '../../utils/formatters';

interface PriceTrendChartProps {
  data: TrendBucketPoint[];
  comparisonData?: TrendBucketPoint[];
  primaryLabel: string;
  comparisonLabel?: string;
  height?: number;
}

export function PriceTrendChart({
  data,
  comparisonData,
  primaryLabel,
  comparisonLabel,
  height = 300,
}: PriceTrendChartProps) {
  const { language, t } = useTranslation();

  if (data.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-[#D5CEBE] bg-[#FAF9F5] p-6 text-sm text-[#4B5563]">
        {t('insights.noTrendData')}
      </div>
    );
  }

  if (comparisonData && comparisonData.length > 0 && comparisonLabel) {
    const merged = data.map((point, idx) => ({
      label: point.label,
      primaryModal: point.modalPrice,
      compareModal: comparisonData[idx]?.modalPrice ?? null,
    }));

    return (
      <div
        role="region"
        style={{ width: '100%', height }}
        aria-label={t('insights.chartCompareTitle')}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={merged} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD0" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#4B5563' }} />
            <YAxis
              tick={{ fontSize: 12, fill: '#4B5563' }}
              tickFormatter={(val: number) => `₹${val}`}
              width={66}
            />
            <Tooltip
              formatter={(value: unknown) =>
                typeof value === 'number' ? formatINR(value, language) : ''
              }
              contentStyle={{
                borderRadius: '12px',
                borderColor: '#D5CEBE',
                fontSize: '13px',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="primaryModal"
              name={primaryLabel}
              stroke="#0F3D24"
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="compareModal"
              name={comparisonLabel}
              stroke="#D97706"
              strokeWidth={2.5}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div role="region" style={{ width: '100%', height }} aria-label={t('insights.chartModalTitle')}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
          <defs>
            <linearGradient id="modalFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#15803D" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#15803D" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD0" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#4B5563' }} />
          <YAxis
            tick={{ fontSize: 12, fill: '#4B5563' }}
            tickFormatter={(val: number) => `₹${val}`}
            width={66}
          />
          <Tooltip
            formatter={(value: unknown) =>
              typeof value === 'number' ? formatINR(value, language) : ''
            }
            contentStyle={{
              borderRadius: '12px',
              borderColor: '#D5CEBE',
              fontSize: '13px',
            }}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="maxPrice"
            name={t('common.maxPrice')}
            stroke="#94A3B8"
            strokeDasharray="4 4"
            fill="none"
          />
          <Area
            type="monotone"
            dataKey="modalPrice"
            name={t('common.modalPrice')}
            stroke="#0F3D24"
            strokeWidth={2.5}
            fill="url(#modalFill)"
          />
          <Area
            type="monotone"
            dataKey="minPrice"
            name={t('common.minPrice')}
            stroke="#65A30D"
            strokeDasharray="3 3"
            fill="none"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
