import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart3, TrendingDown, TrendingUp } from 'lucide-react';
import { ArrivalsChart } from '../../components/charts/ArrivalsChart';
import { PriceTrendChart } from '../../components/charts/PriceTrendChart';
import { Card } from '../../components/common/Card';
import { SampleDataBanner } from '../../components/common/SampleDataBanner';
import { StatCard } from '../../components/common/StatCard';
import { usePreferences } from '../../hooks/usePreferences';
import { useTranslation } from '../../hooks/useTranslation';
import {
  getAllCrops,
  getAllMandis,
  getLatestPricesForCrop,
  getTrendSeries,
} from '../../services/mandi/mandiService';
import type { TrendTimeframe } from '../../types';
import { formatINR, formatNumber, formatPctChange } from '../../utils/formatters';

export function MarketInsightsPage() {
  const { language, t, getCropName } = useTranslation();
  const { preferences } = usePreferences();
  const [searchParams] = useSearchParams();

  const crops = useMemo(() => getAllCrops(), []);
  const allMandis = useMemo(() => getAllMandis(), []);

  const initialCrop = searchParams.get('crop') ?? preferences.preferredCropId;
  const [cropId, setCropId] = useState(
    crops.some((c) => c.id === initialCrop) ? initialCrop : 'onion',
  );
  const [timeframe, setTimeframe] = useState<TrendTimeframe>('daily');

  const cropEntries = useMemo(() => getLatestPricesForCrop(cropId), [cropId]);
  const availableMandis = useMemo(() => {
    const ids = new Set(cropEntries.map((e) => e.mandiId));
    return allMandis.filter((m) => ids.has(m.id));
  }, [allMandis, cropEntries]);

  const [mandiId, setMandiId] = useState(availableMandis[0]?.id ?? allMandis[0].id);
  const [compareMandiId, setCompareMandiId] = useState<string>('NONE');

  useEffect(() => {
    if (!availableMandis.some((m) => m.id === mandiId)) {
      setMandiId(availableMandis[0]?.id ?? allMandis[0].id);
    }
    if (compareMandiId !== 'NONE' && !availableMandis.some((m) => m.id === compareMandiId)) {
      setCompareMandiId('NONE');
    }
  }, [availableMandis, mandiId, compareMandiId, allMandis]);

  const primarySeries = useMemo(
    () => getTrendSeries(mandiId, cropId, timeframe),
    [mandiId, cropId, timeframe],
  );

  const compareSeries = useMemo(() => {
    if (compareMandiId === 'NONE' || compareMandiId === mandiId) return undefined;
    return getTrendSeries(compareMandiId, cropId, timeframe);
  }, [compareMandiId, mandiId, cropId, timeframe]);

  const primaryMandi = allMandis.find((m) => m.id === mandiId);
  const compareMandi = allMandis.find((m) => m.id === compareMandiId);

  const stats = useMemo(() => {
    if (primarySeries.length === 0) {
      return null;
    }
    const first = primarySeries[0].modalPrice;
    const last = primarySeries[primarySeries.length - 1].modalPrice;
    const high = Math.max(...primarySeries.map((p) => p.maxPrice));
    const low = Math.min(...primarySeries.map((p) => p.minPrice));
    const avgArrivals = Math.round(
      primarySeries.reduce((s, p) => s + p.arrivalsQuintals, 0) / primarySeries.length,
    );
    return {
      change: formatPctChange(last, first),
      high,
      low,
      avgArrivals,
    };
  }, [primarySeries]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">
          {t('insights.title')}
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">{t('insights.subtitle')}</p>
      </div>

      <SampleDataBanner />

      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('insights.selectCropLabel')}
            <select
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              {crops.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {getCropName(crop.id)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('insights.selectMandiLabel')}
            <select
              value={mandiId}
              onChange={(e) => setMandiId(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              {availableMandis.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.district})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('insights.compareMandiLabel')}
            <select
              value={compareMandiId}
              onChange={(e) => setCompareMandiId(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="NONE">{t('insights.none')}</option>
              {availableMandis
                .filter((m) => m.id !== mandiId)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.district})
                  </option>
                ))}
            </select>
          </label>

          <div className="flex flex-col text-xs font-semibold text-[#4B5563]">
            <span>{t('insights.timeframeLabel')}</span>
            <div className="mt-1 grid grid-cols-3 gap-1 rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] p-1">
              {(['daily', 'weekly', 'monthly'] as TrendTimeframe[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  aria-pressed={timeframe === tf}
                  className={`min-h-[38px] rounded-lg px-2 text-xs font-semibold transition ${
                    timeframe === tf
                      ? 'bg-[#0F3D24] text-white'
                      : 'text-[#1E2522] hover:bg-[#EDE8DC]'
                  }`}
                >
                  {tf === 'daily'
                    ? t('insights.daily')
                    : tf === 'weekly'
                      ? t('insights.weekly')
                      : t('insights.monthly')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={t('insights.periodChange')}
            value={stats.change.formatted}
            trend={stats.change}
            icon={
              stats.change.direction === 'down' ? (
                <TrendingDown className="h-5 w-5" aria-hidden="true" />
              ) : (
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
              )
            }
          />
          <StatCard
            label={t('insights.periodHigh')}
            value={formatINR(stats.high, language)}
            subtext={getCropName(cropId)}
          />
          <StatCard
            label={t('insights.periodLow')}
            value={formatINR(stats.low, language)}
            subtext={primaryMandi?.name}
          />
          <StatCard
            label={t('insights.avgArrivals')}
            value={`${formatNumber(stats.avgArrivals, language)} ${t('common.quintal')}`}
            icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      )}

      <Card>
        <h2 className="mb-4 text-lg font-bold text-[#0F3D24]">
          {compareSeries && compareMandi
            ? t('insights.chartCompareTitle')
            : t('insights.chartModalTitle')}
        </h2>
        <PriceTrendChart
          data={primarySeries}
          comparisonData={compareSeries}
          primaryLabel={primaryMandi?.name ?? getCropName(cropId)}
          comparisonLabel={compareMandi?.name}
          height={320}
        />
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-bold text-[#0F3D24]">
          {t('insights.chartArrivalsTitle')}
        </h2>
        <ArrivalsChart data={primarySeries} height={250} />
      </Card>
    </div>
  );
}
