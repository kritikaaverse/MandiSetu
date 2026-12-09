import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Calculator, RotateCcw, Scale, Search } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { SampleDataBanner } from '../../components/common/SampleDataBanner';
import { PriceChangePill } from '../../components/mandi/PriceChangePill';
import { usePreferences } from '../../hooks/usePreferences';
import { useTranslation } from '../../hooks/useTranslation';
import {
  getAllCrops,
  getAllMandis,
  getAvailableDates,
  getAvailableStates,
  getDistrictsForState,
  getEnrichedPrices,
  type PriceExplorerFilters,
} from '../../services/mandi/mandiService';
import { formatDateLabel, formatINR, formatNumber, formatTimeStamp } from '../../utils/formatters';
import { sanitizeSearchQuery } from '../../utils/sanitize';

export function PriceExplorerPage() {
  const { language, t, getCropName } = useTranslation();
  const { preferences, toggleSavedMandi } = usePreferences();

  const crops = useMemo(() => getAllCrops(), []);
  const mandis = useMemo(() => getAllMandis(), []);
  const states = useMemo(() => getAvailableStates(), []);
  const dates = useMemo(() => getAvailableDates(), []);

  const [cropQuery, setCropQuery] = useState('');
  const [mandiQuery, setMandiQuery] = useState('');
  const [cropId, setCropId] = useState('ALL');
  const [state, setState] = useState('ALL');
  const [district, setDistrict] = useState('ALL');
  const [mandiId, setMandiId] = useState('ALL');
  const [date, setDate] = useState(dates[0] ?? 'ALL');
  const [sortBy, setSortBy] = useState<PriceExplorerFilters['sortBy']>('modal_desc');

  const districts = useMemo(() => getDistrictsForState(state), [state]);

  const results = useMemo(() => {
    const normalizedCropSearch = sanitizeSearchQuery(cropQuery).toLowerCase();
    // Match localized crop names as well as English slugs/grades
    const baseResults = getEnrichedPrices({
      mandiQuery,
      cropId,
      state,
      district,
      mandiId,
      date,
      sortBy,
    });

    if (!normalizedCropSearch) return baseResults;

    return baseResults.filter((entry) => {
      const localized = getCropName(entry.cropId).toLowerCase();
      return (
        localized.includes(normalizedCropSearch) ||
        entry.cropId.toLowerCase().includes(normalizedCropSearch) ||
        (entry.grade ?? '').toLowerCase().includes(normalizedCropSearch)
      );
    });
  }, [cropQuery, mandiQuery, cropId, state, district, mandiId, date, sortBy, getCropName]);

  const resetAll = () => {
    setCropQuery('');
    setMandiQuery('');
    setCropId('ALL');
    setState('ALL');
    setDistrict('ALL');
    setMandiId('ALL');
    setDate(dates[0] ?? 'ALL');
    setSortBy('modal_desc');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">
          {t('explorer.title')}
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">{t('explorer.subtitle')}</p>
      </div>

      <SampleDataBanner />

      {/* Search & Filter Panel */}
      <Card>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.crop')}
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={cropQuery}
                onChange={(e) => setCropQuery(sanitizeSearchQuery(e.target.value))}
                placeholder={t('explorer.searchCropPlaceholder')}
                className="min-h-[44px] w-full rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] pl-9 pr-3 text-sm text-[#1E2522]"
              />
            </div>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.mandi')}
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={mandiQuery}
                onChange={(e) => setMandiQuery(sanitizeSearchQuery(e.target.value))}
                placeholder={t('explorer.searchMandiPlaceholder')}
                className="min-h-[44px] w-full rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] pl-9 pr-3 text-sm text-[#1E2522]"
              />
            </div>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.crop')}
            <select
              aria-label={t('common.crop')}
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="ALL">{t('common.allCrops')}</option>
              {crops.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {getCropName(crop.id)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.state')}
            <select
              aria-label={t('common.state')}
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setDistrict('ALL');
              }}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="ALL">{t('common.allStates')}</option>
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
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="ALL">{t('common.allDistricts')}</option>
              {districts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.mandi')}
            <select
              aria-label={t('common.mandi')}
              value={mandiId}
              onChange={(e) => setMandiId(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="ALL">{t('common.allMandis')}</option>
              {mandis.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('common.date')}
            <select
              aria-label={t('common.date')}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="ALL">{t('common.allDates')}</option>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {formatDateLabel(d, language)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('explorer.sortLabel')}
            <select
              aria-label={t('explorer.sortLabel')}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as PriceExplorerFilters['sortBy'])}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              <option value="modal_desc">{t('explorer.sortModalDesc')}</option>
              <option value="modal_asc">{t('explorer.sortModalAsc')}</option>
              <option value="arrivals_desc">{t('explorer.sortArrivalsDesc')}</option>
              <option value="name_asc">{t('explorer.sortNameAsc')}</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE8DC] pt-3">
          <p className="text-sm font-medium text-[#4B5563]">
            {t('explorer.resultsCount', { count: results.length })}
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] px-4 py-2 text-sm font-semibold text-[#1E2522] hover:bg-[#EDE8DC]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t('common.resetFilters')}
          </button>
        </div>
      </Card>

      {/* Results */}
      {results.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title={t('explorer.emptyTitle')}
          description={t('explorer.emptyDesc')}
          action={
            <button
              type="button"
              onClick={resetAll}
              className="min-h-[44px] rounded-xl bg-[#0F3D24] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
            >
              {t('common.resetFilters')}
            </button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card padding="sm" className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2DDD0] text-xs font-bold uppercase tracking-wider text-[#4B5563]">
                  <th className="px-3 py-3">{t('common.crop')}</th>
                  <th className="px-3 py-3">{t('common.mandi')}</th>
                  <th className="px-3 py-3">{t('common.minPrice')}</th>
                  <th className="px-3 py-3">{t('common.modalPrice')}</th>
                  <th className="px-3 py-3">{t('common.maxPrice')}</th>
                  <th className="px-3 py-3">{t('common.arrivals')}</th>
                  <th className="px-3 py-3">{t('common.updatedAt')}</th>
                  <th className="px-3 py-3 text-right">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE8DC]">
                {results.map((row) => {
                  const isSaved = preferences.savedMandiIds.includes(row.mandiId);
                  return (
                    <tr key={row.id} className="hover:bg-[#FAF9F5]">
                      <td className="px-3 py-3.5">
                        <p className="font-semibold text-[#1E2522]">{getCropName(row.cropId)}</p>
                        <p className="text-xs text-[#4B5563]">
                          {row.grade ?? t('common.notAvailable')}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-semibold text-[#1E2522]">{row.mandi.name}</p>
                        <p className="text-xs text-[#4B5563]">
                          {row.mandi.district}, {row.mandi.state}
                        </p>
                      </td>
                      <td className="font-mono-num px-3 py-3.5 text-[#4B5563]">
                        {formatINR(row.minPrice, language)}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-bold text-[#0F3D24]">
                            {formatINR(row.modalPrice, language)}
                          </span>
                          <PriceChangePill
                            current={row.modalPrice}
                            previous={row.previousModalPrice}
                          />
                        </div>
                      </td>
                      <td className="font-mono-num px-3 py-3.5 text-[#4B5563]">
                        {formatINR(row.maxPrice, language)}
                      </td>
                      <td className="font-mono-num px-3 py-3.5 text-[#1E2522]">
                        {row.arrivalsQuintals !== null
                          ? `${formatNumber(row.arrivalsQuintals, language)} ${t('common.quintal')}`
                          : t('common.notAvailable')}
                      </td>
                      <td className="px-3 py-3.5 text-xs text-[#4B5563]">
                        <p>{formatTimeStamp(row.updatedAt, language)}</p>
                        <span className="mt-0.5 inline-block rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold text-[#15803D]">
                          {t('common.sourceSample')}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleSavedMandi(row.mandiId)}
                            aria-label={isSaved ? t('common.saved') : t('common.save')}
                            className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border px-2.5 text-xs font-semibold ${
                              isSaved
                                ? 'border-[#15803D] bg-[#ECFDF5] text-[#0F3D24]'
                                : 'border-[#D5CEBE] bg-white text-[#4B5563] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {isSaved ? (
                              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Bookmark className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                          <Link
                            to={`/comparison?crop=${row.cropId}&mandis=${row.mandiId}`}
                            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#D5CEBE] bg-white px-2.5 text-xs font-semibold text-[#1E2522] hover:bg-[#FAF9F5]"
                          >
                            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('explorer.addToCompare')}
                          </Link>
                          <Link
                            to={`/calculator?crop=${row.cropId}&mandi=${row.mandiId}`}
                            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#0F3D24] px-2.5 text-xs font-semibold text-white hover:bg-[#14532D]"
                          >
                            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('explorer.openCalculator')}
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          {/* Mobile Cards */}
          <div className="grid gap-3 md:hidden">
            {results.map((row) => {
              const isSaved = preferences.savedMandiIds.includes(row.mandiId);
              return (
                <Card key={row.id} padding="sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase text-[#15803D]">
                        {getCropName(row.cropId)} • {row.grade ?? t('common.notAvailable')}
                      </span>
                      <h2 className="mt-0.5 text-base font-bold text-[#1E2522]">
                        {row.mandi.name}
                      </h2>
                      <p className="text-xs text-[#4B5563]">
                        {row.mandi.district}, {row.mandi.state}
                      </p>
                    </div>
                    <PriceChangePill current={row.modalPrice} previous={row.previousModalPrice} />
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#FAF9F5] p-2.5 text-center">
                    <div>
                      <p className="text-[11px] text-[#4B5563]">{t('common.minPrice')}</p>
                      <p className="font-mono-num text-sm font-semibold">
                        {formatINR(row.minPrice, language)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#0F3D24]">
                        {t('common.modalPrice')}
                      </p>
                      <p className="font-mono-num text-base font-bold text-[#0F3D24]">
                        {formatINR(row.modalPrice, language)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#4B5563]">{t('common.maxPrice')}</p>
                      <p className="font-mono-num text-sm font-semibold">
                        {formatINR(row.maxPrice, language)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
                    <span>
                      {t('common.arrivals')}:{' '}
                      {row.arrivalsQuintals !== null
                        ? `${formatNumber(row.arrivalsQuintals, language)} ${t('common.quintal')}`
                        : t('common.notAvailable')}
                    </span>
                    <span>{t('common.sourceSample')}</span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSavedMandi(row.mandiId)}
                      className="min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-2 text-xs font-semibold text-[#1E2522]"
                    >
                      {isSaved ? t('common.saved') : t('common.save')}
                    </button>
                    <Link
                      to={`/comparison?crop=${row.cropId}&mandis=${row.mandiId}`}
                      className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#D5CEBE] bg-white px-2 text-xs font-semibold text-[#1E2522]"
                    >
                      {t('common.compare')}
                    </Link>
                    <Link
                      to={`/calculator?crop=${row.cropId}&mandi=${row.mandiId}`}
                      className="flex min-h-[44px] items-center justify-center rounded-xl bg-[#0F3D24] px-2 text-xs font-semibold text-white"
                    >
                      {t('explorer.openCalculator')}
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
