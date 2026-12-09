import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Calculator,
  HelpCircle,
  IndianRupee,
  MapPin,
  Scale,
  Search,
  TrendingUp,
} from 'lucide-react';
import { PriceTrendChart } from '../../components/charts/PriceTrendChart';
import { Card } from '../../components/common/Card';
import { SampleDataBanner } from '../../components/common/SampleDataBanner';
import { StatCard } from '../../components/common/StatCard';
import { PriceChangePill } from '../../components/mandi/PriceChangePill';
import { usePreferences } from '../../hooks/usePreferences';
import { useTranslation } from '../../hooks/useTranslation';
import {
  calculateProfit,
  estimateDefaultExpensesForMandi,
} from '../../services/calculator/profitCalculatorService';
import {
  getAllCrops,
  getAvailableStates,
  getDistrictsForState,
  getLatestPricesForCrop,
  getTrendSeries,
} from '../../services/mandi/mandiService';
import { formatINR, formatNumber, formatPctChange, formatTimeStamp } from '../../utils/formatters';

export function DashboardPage() {
  const { language, t, getCropName } = useTranslation();
  const { preferences, updatePreferences } = usePreferences();

  const crops = useMemo(() => getAllCrops(), []);
  const states = useMemo(() => getAvailableStates(), []);
  const districts = useMemo(
    () => getDistrictsForState(preferences.preferredState),
    [preferences.preferredState],
  );

  const cropPrices = useMemo(
    () => getLatestPricesForCrop(preferences.preferredCropId),
    [preferences.preferredCropId],
  );

  const regionalPrices = useMemo(() => {
    const inState = cropPrices.filter((p) => p.mandi.state === preferences.preferredState);
    return inState.length > 0 ? inState : cropPrices;
  }, [cropPrices, preferences.preferredState]);

  const bestModalEntry = regionalPrices[0] ?? null;
  const avgModalPrice = useMemo(() => {
    if (regionalPrices.length === 0) return 0;
    const sum = regionalPrices.reduce((acc, item) => acc + item.modalPrice, 0);
    return Math.round(sum / regionalPrices.length);
  }, [regionalPrices]);

  const trendSeries = useMemo(() => {
    if (!bestModalEntry) return [];
    return getTrendSeries(bestModalEntry.mandiId, bestModalEntry.cropId, 'daily');
  }, [bestModalEntry]);

  const recommendedMarkets = useMemo(() => {
    const qty = 10;
    return cropPrices
      .map((entry) => {
        const defaults = estimateDefaultExpensesForMandi(entry.mandi, qty, entry.modalPrice);
        const calc = calculateProfit({
          cropId: entry.cropId,
          mandiId: entry.mandiId,
          quantityQuintals: qty,
          sellingPricePerQuintal: entry.modalPrice,
          ...defaults,
        });
        return {
          entry,
          netPerQuintal: calc.result?.netRealizationPerQuintal ?? entry.modalPrice,
          netTotal: calc.result?.estimatedNetRevenue ?? 0,
        };
      })
      .sort((a, b) => b.netPerQuintal - a.netPerQuintal)
      .slice(0, 4);
  }, [cropPrices]);

  const priceDrops = useMemo(
    () =>
      cropPrices.filter((entry) => {
        const change = formatPctChange(entry.modalPrice, entry.previousModalPrice);
        return change.pct <= -3;
      }),
    [cropPrices],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
            {t('dashboard.welcome')}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">
            {t('dashboard.title')}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">{t('dashboard.subtitle')}</p>
        </div>

        {/* Region & Crop Controls */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.state')}
            <select
              aria-label={t('common.state')}
              value={preferences.preferredState}
              onChange={(e) => {
                const nextState = e.target.value;
                const nextDistricts = getDistrictsForState(nextState);
                updatePreferences({
                  preferredState: nextState,
                  preferredDistrict: nextDistricts[0] ?? '',
                });
              }}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm font-medium text-[#1E2522]"
            >
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.district')}
            <select
              aria-label={t('common.district')}
              value={preferences.preferredDistrict}
              onChange={(e) => updatePreferences({ preferredDistrict: e.target.value })}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm font-medium text-[#1E2522]"
            >
              {districts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('dashboard.activeCrop')}
            <select
              aria-label={t('dashboard.activeCrop')}
              value={preferences.preferredCropId}
              onChange={(e) => updatePreferences({ preferredCropId: e.target.value })}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm font-medium text-[#1E2522]"
            >
              {crops.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {getCropName(crop.id)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <SampleDataBanner />

      {preferences.priceDropAlerts && priceDrops.length > 0 && (
        <div
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <strong>{getCropName(preferences.preferredCropId)}:</strong>{' '}
          {priceDrops
            .map(
              (d) =>
                `${d.mandi.name} (${formatPctChange(d.modalPrice, d.previousModalPrice).formatted})`,
            )
            .join(', ')}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          highlight
          label={t('dashboard.bestModalTitle')}
          value={bestModalEntry ? formatINR(bestModalEntry.modalPrice, language) : '—'}
          subtext={
            bestModalEntry
              ? `${bestModalEntry.mandi.name} (${t('common.perQuintal')})`
              : t('dashboard.noDataForCrop')
          }
          trend={
            bestModalEntry
              ? formatPctChange(bestModalEntry.modalPrice, bestModalEntry.previousModalPrice)
              : undefined
          }
          icon={<IndianRupee className="h-5 w-5" aria-hidden="true" />}
        />

        <StatCard
          label={t('dashboard.avgModalTitle')}
          value={avgModalPrice > 0 ? formatINR(avgModalPrice, language) : '—'}
          subtext={`${getCropName(preferences.preferredCropId)} • ${preferences.preferredState}`}
          icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
        />

        <StatCard
          label={t('dashboard.availableMandisTitle')}
          value={formatNumber(cropPrices.length, language)}
          subtext={`${preferences.preferredDistrict}, ${preferences.preferredState}`}
          icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
        />

        <StatCard
          label={t('dashboard.savedMarketsTitle')}
          value={formatNumber(preferences.savedMandiIds.length, language)}
          subtext={`${formatNumber(preferences.savedCropIds.length, language)} ${t('watchlist.savedCropsTitle')}`}
          icon={<Bookmark className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Price Trend Chart */}
        <Card className="min-w-0 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F3D24]">{t('dashboard.trendCardTitle')}</h2>
              <p className="text-xs text-[#4B5563]">
                {getCropName(preferences.preferredCropId)}
                {bestModalEntry ? ` — ${bestModalEntry.mandi.name}` : ''}
              </p>
            </div>
            <Link
              to={`/insights?crop=${preferences.preferredCropId}`}
              className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-[#15803D] hover:underline"
            >
              {t('nav.insights')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <PriceTrendChart
            data={trendSeries}
            primaryLabel={bestModalEntry?.mandi.name ?? getCropName(preferences.preferredCropId)}
            height={280}
          />
        </Card>

        {/* Recommended Mandis */}
        <Card className="min-w-0 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#0F3D24]">{t('dashboard.recommendedTitle')}</h2>
          </div>

          {recommendedMarkets.length === 0 ? (
            <p className="text-sm text-[#4B5563]">{t('dashboard.noDataForCrop')}</p>
          ) : (
            <div className="space-y-3">
              {recommendedMarkets.map(({ entry, netPerQuintal }, index) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F3D24] text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <p className="truncate font-semibold text-[#1E2522]">{entry.mandi.name}</p>
                    </div>
                    <p className="mt-1 text-xs text-[#4B5563]">
                      {entry.mandi.district}, {entry.mandi.state} • {t('common.modalPrice')}:{' '}
                      <span className="font-mono-num font-semibold text-[#1E2522]">
                        {formatINR(entry.modalPrice, language)}
                      </span>
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-[11px] font-medium text-[#4B5563]">
                      {t('dashboard.netEstimateLabel')}
                    </p>
                    <p className="font-mono-num text-base font-bold text-[#15803D]">
                      {formatINR(netPerQuintal, language)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to={`/comparison?crop=${preferences.preferredCropId}`}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F3D24] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532D]"
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
              {t('dashboard.quickCompare')}
            </Link>
            <Link
              to={`/calculator?crop=${preferences.preferredCropId}`}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#0F3D24] bg-white px-4 py-2 text-sm font-semibold text-[#0F3D24] hover:bg-[#ECFDF5]"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              {t('dashboard.quickCalculate')}
            </Link>
          </div>
        </Card>
      </div>

      {/* Recent Updates & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0F3D24]">
              {t('dashboard.recentUpdatesTitle')}
            </h2>
            <Link to="/explorer" className="text-sm font-semibold text-[#15803D] hover:underline">
              {t('common.explorePrices')}
            </Link>
          </div>

          <div className="divide-y divide-[#EDE8DC]">
            {cropPrices.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-semibold text-[#1E2522]">
                    {entry.mandi.name}{' '}
                    <span className="text-xs font-normal text-[#4B5563]">
                      ({entry.mandi.district})
                    </span>
                  </p>
                  <p className="text-xs text-[#4B5563]">
                    {t('common.updatedAt')}: {formatTimeStamp(entry.updatedAt, language)} •{' '}
                    {t('common.sourceSample')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <PriceChangePill current={entry.modalPrice} previous={entry.previousModalPrice} />
                  <span className="font-mono-num text-base font-bold text-[#0F3D24]">
                    {formatINR(entry.modalPrice, language)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="min-w-0 lg:col-span-4">
          <h2 className="text-lg font-bold text-[#0F3D24]">{t('dashboard.quickActionsTitle')}</h2>
          <div className="mt-4 grid gap-2.5">
            {[
              { to: '/explorer', label: t('dashboard.quickExplorer'), icon: Search },
              { to: '/comparison', label: t('dashboard.quickCompare'), icon: Scale },
              { to: '/calculator', label: t('dashboard.quickCalculate'), icon: Calculator },
              { to: '/help', label: t('dashboard.quickHelp'), icon: HelpCircle },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="flex min-h-[46px] items-center justify-between rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] px-4 py-2.5 text-sm font-semibold text-[#1E2522] transition hover:border-[#15803D] hover:bg-[#ECFDF5]"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                    {action.label}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#4B5563]" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
