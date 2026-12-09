import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Award, Calculator, Check, Scale } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { SampleDataBanner } from '../../components/common/SampleDataBanner';
import { PriceChangePill } from '../../components/mandi/PriceChangePill';
import { APP_CONFIG } from '../../config/appConfig';
import { usePreferences } from '../../hooks/usePreferences';
import { useTranslation } from '../../hooks/useTranslation';
import {
  calculateProfit,
  estimateDefaultExpensesForMandi,
} from '../../services/calculator/profitCalculatorService';
import { getAllCrops, getLatestPricesForCrop } from '../../services/mandi/mandiService';
import { formatINR, formatNumber, formatTimeStamp } from '../../utils/formatters';
import { parseSafeNonNegativeNumber } from '../../utils/validators';

export function MandiComparisonPage() {
  const { language, t, getCropName } = useTranslation();
  const { preferences } = usePreferences();
  const [searchParams] = useSearchParams();

  const crops = useMemo(() => getAllCrops(), []);
  const initialCrop = searchParams.get('crop') ?? preferences.preferredCropId;
  const [cropId, setCropId] = useState(
    crops.some((c) => c.id === initialCrop) ? initialCrop : 'onion',
  );
  const [qtyInput, setQtyInput] = useState('10');

  const availableEntries = useMemo(() => getLatestPricesForCrop(cropId), [cropId]);

  const [selectedMandiIds, setSelectedMandiIds] = useState<string[]>(() => {
    const paramMandis = (searchParams.get('mandis') ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (paramMandis.length >= 2) {
      return paramMandis.slice(0, APP_CONFIG.comparisonLimits.maxMandis);
    }
    if (paramMandis.length === 1) {
      const other = availableEntries.find((e) => e.mandiId !== paramMandis[0])?.mandiId;
      return other ? [paramMandis[0], other] : paramMandis;
    }
    return availableEntries.slice(0, 3).map((e) => e.mandiId);
  });

  useEffect(() => {
    const validIds = new Set(availableEntries.map((e) => e.mandiId));
    const filtered = selectedMandiIds.filter((id) => validIds.has(id));
    if (filtered.length >= 2) {
      if (filtered.length !== selectedMandiIds.length) {
        setSelectedMandiIds(filtered);
      }
    } else {
      setSelectedMandiIds(
        availableEntries.slice(0, Math.min(3, availableEntries.length)).map((e) => e.mandiId),
      );
    }
  }, [cropId, availableEntries]); // eslint-disable-line react-hooks/exhaustive-deps

  const parsedQty = parseSafeNonNegativeNumber(qtyInput);
  const effectiveQty = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : 10;

  const toggleMandi = (mandiId: string) => {
    setSelectedMandiIds((prev) => {
      if (prev.includes(mandiId)) {
        return prev.filter((id) => id !== mandiId);
      }
      if (prev.length >= APP_CONFIG.comparisonLimits.maxMandis) {
        return prev;
      }
      return [...prev, mandiId];
    });
  };

  const comparedItems = useMemo(() => {
    return availableEntries
      .filter((entry) => selectedMandiIds.includes(entry.mandiId))
      .map((entry) => {
        const defaults = estimateDefaultExpensesForMandi(
          entry.mandi,
          effectiveQty,
          entry.modalPrice,
        );
        const calc = calculateProfit({
          cropId,
          mandiId: entry.mandiId,
          quantityQuintals: effectiveQty,
          sellingPricePerQuintal: entry.modalPrice,
          ...defaults,
        });
        return {
          entry,
          defaults,
          profit: calc.result,
        };
      });
  }, [availableEntries, selectedMandiIds, cropId, effectiveQty]);

  const highestModalId = useMemo(() => {
    if (comparedItems.length === 0) return null;
    return comparedItems.reduce((best, item) =>
      item.entry.modalPrice > best.entry.modalPrice ? item : best,
    ).entry.mandiId;
  }, [comparedItems]);

  const highestNetId = useMemo(() => {
    if (comparedItems.length === 0) return null;
    return comparedItems.reduce((best, item) =>
      (item.profit?.estimatedNetRevenue ?? -Infinity) >
      (best.profit?.estimatedNetRevenue ?? -Infinity)
        ? item
        : best,
    ).entry.mandiId;
  }, [comparedItems]);

  const modalWinner = comparedItems.find((i) => i.entry.mandiId === highestModalId);
  const netWinner = comparedItems.find((i) => i.entry.mandiId === highestNetId);
  const modalVsNetDiffers =
    modalWinner && netWinner && modalWinner.entry.mandiId !== netWinner.entry.mandiId;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">
          {t('comparison.title')}
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">{t('comparison.subtitle')}</p>
      </div>

      <SampleDataBanner />

      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('comparison.selectCropLabel')}
            <select
              aria-label={t('comparison.selectCropLabel')}
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm font-medium text-[#1E2522]"
            >
              {crops.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {getCropName(crop.id)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('comparison.quantityAssumed')}
            <input
              type="number"
              min="1"
              step="1"
              value={qtyInput}
              onChange={(e) => setQtyInput(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] px-3 text-sm font-medium text-[#1E2522]"
            />
          </label>
        </div>

        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
              {t('comparison.selectedMandisLabel')} ({selectedMandiIds.length}/4)
            </p>
            {selectedMandiIds.length >= APP_CONFIG.comparisonLimits.maxMandis && (
              <p className="text-xs font-medium text-amber-800">{t('comparison.limitReached')}</p>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {availableEntries.map((entry) => {
              const selected = selectedMandiIds.includes(entry.mandiId);
              const disabled =
                !selected && selectedMandiIds.length >= APP_CONFIG.comparisonLimits.maxMandis;
              return (
                <button
                  key={entry.mandiId}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleMandi(entry.mandiId)}
                  aria-pressed={selected}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                    selected
                      ? 'border-[#0F3D24] bg-[#0F3D24] text-white'
                      : disabled
                        ? 'cursor-not-allowed border-[#E2DDD0] bg-stone-100 text-stone-400'
                        : 'border-[#D5CEBE] bg-[#FAF9F5] text-[#1E2522] hover:bg-[#EDE8DC]'
                  }`}
                >
                  {selected && <Check className="h-4 w-4" aria-hidden="true" />}
                  <span>{entry.mandi.name}</span>
                  <span className="font-mono-num text-xs opacity-85">
                    {formatINR(entry.modalPrice, language)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {modalVsNetDiffers && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="font-medium">
            {t('comparison.warningModalVsNet', {
              modalMandi: modalWinner.entry.mandi.name,
              netMandi: netWinner.entry.mandi.name,
            })}
          </p>
        </div>
      )}

      {comparedItems.length < APP_CONFIG.comparisonLimits.minMandis ? (
        <EmptyState
          icon={<Scale className="h-6 w-6" aria-hidden="true" />}
          title={t('comparison.needMoreTitle')}
          description={t('comparison.needMoreDesc')}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {comparedItems.map(({ entry, defaults, profit }) => {
            const isHighestModal = entry.mandiId === highestModalId;
            const isHighestNet = entry.mandiId === highestNetId;
            const totalDeductions = defaults.loadingUnloadingExpense + defaults.otherDeductions;

            return (
              <Card
                key={entry.mandiId}
                className={`flex flex-col justify-between ${
                  isHighestNet ? 'ring-2 ring-[#15803D]' : ''
                }`}
              >
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    {isHighestModal && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('comparison.highestModalBadge')}
                      </span>
                    )}
                    {isHighestNet && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-bold text-[#0F3D24]">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('comparison.highestNetBadge')}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-[#0F3D24]">{entry.mandi.name}</h2>
                  <p className="text-xs text-[#4B5563]">
                    {entry.mandi.district}, {entry.mandi.state}
                  </p>

                  <div className="mt-4 rounded-xl bg-[#FAF9F5] p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#4B5563]">
                        {t('common.modalPrice')}
                      </span>
                      <PriceChangePill
                        current={entry.modalPrice}
                        previous={entry.previousModalPrice}
                      />
                    </div>
                    <p className="font-mono-num mt-1 text-2xl font-extrabold text-[#0F3D24]">
                      {formatINR(entry.modalPrice, language)}
                      <span className="text-xs font-normal text-[#4B5563]">
                        {' '}
                        {t('common.perQuintal')}
                      </span>
                    </p>
                  </div>

                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#4B5563]">{t('comparison.priceSpread')}</dt>
                      <dd className="font-mono-num font-medium">
                        {formatINR(entry.minPrice, language)} –{' '}
                        {formatINR(entry.maxPrice, language)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#4B5563]">{t('common.arrivals')}</dt>
                      <dd className="font-mono-num font-medium">
                        {entry.arrivalsQuintals !== null
                          ? `${formatNumber(entry.arrivalsQuintals, language)} ${t('common.quintal')}`
                          : t('common.notAvailable')}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#4B5563]">
                        {t('comparison.transportEstimate', { qty: effectiveQty })}
                      </dt>
                      <dd className="font-mono-num text-rose-800">
                        -{formatINR(defaults.transportationExpense, language)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#4B5563]">{t('comparison.deductionsEstimate')}</dt>
                      <dd className="font-mono-num text-rose-800">
                        -{formatINR(totalDeductions, language)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 border-t border-[#E2DDD0] pt-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-semibold text-[#4B5563]">
                        {t('comparison.estimatedNetTotal')}
                      </span>
                      <span className="font-mono-num text-lg font-extrabold text-[#15803D]">
                        {profit ? formatINR(profit.estimatedNetRevenue, language) : '—'}
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline justify-between text-xs">
                      <span className="text-[#4B5563]">{t('comparison.estimatedNetPerQtl')}</span>
                      <span className="font-mono-num font-bold text-[#0F3D24]">
                        {profit ? formatINR(profit.netRealizationPerQuintal, language) : '—'}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] text-[#4B5563]">
                      {t('common.updatedAt')}: {formatTimeStamp(entry.updatedAt, language)}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/calculator?crop=${cropId}&mandi=${entry.mandiId}&qty=${effectiveQty}`}
                  className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F3D24] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532D]"
                >
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  {t('common.calculate')}
                </Link>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
