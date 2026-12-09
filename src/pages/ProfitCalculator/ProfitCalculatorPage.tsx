import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Calculator, CheckCircle2, RefreshCw } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { SampleDataBanner } from '../../components/common/SampleDataBanner';
import { usePreferences } from '../../hooks/usePreferences';
import { useTranslation } from '../../hooks/useTranslation';
import { verifyProfitOnServer } from '../../services/api/apiClient';
import {
  calculateProfit,
  estimateDefaultExpensesForMandi,
} from '../../services/calculator/profitCalculatorService';
import {
  getAllCrops,
  getAllMandis,
  getLatestPricesForCrop,
} from '../../services/mandi/mandiService';
import { formatINR } from '../../utils/formatters';
import { parseSafeNonNegativeNumber } from '../../utils/validators';

export function ProfitCalculatorPage() {
  const { language, t, getCropName } = useTranslation();
  const { preferences } = usePreferences();
  const [searchParams] = useSearchParams();

  const crops = useMemo(() => getAllCrops(), []);
  const allMandis = useMemo(() => getAllMandis(), []);

  const initialCrop = searchParams.get('crop') ?? preferences.preferredCropId;
  const [cropId, setCropId] = useState(
    crops.some((c) => c.id === initialCrop) ? initialCrop : 'onion',
  );

  const cropPrices = useMemo(() => getLatestPricesForCrop(cropId), [cropId]);
  const initialMandi = searchParams.get('mandi') ?? cropPrices[0]?.mandiId ?? allMandis[0].id;
  const [mandiId, setMandiId] = useState(initialMandi);
  const [quantityStr, setQuantityStr] = useState(searchParams.get('qty') ?? '10');
  const [priceStr, setPriceStr] = useState('2180');
  const [transportStr, setTransportStr] = useState('850');
  const [loadingStr, setLoadingStr] = useState('220');
  const [otherStr, setOtherStr] = useState('327');

  const [secondMandiId, setSecondMandiId] = useState(
    allMandis.find((m) => m.id !== initialMandi)?.id ?? allMandis[1].id,
  );
  const [secondPriceStr, setSecondPriceStr] = useState('2240');

  const selectedMandi = useMemo(
    () => allMandis.find((m) => m.id === mandiId) ?? allMandis[0],
    [allMandis, mandiId],
  );

  const secondMandi = useMemo(
    () => allMandis.find((m) => m.id === secondMandiId) ?? allMandis[0],
    [allMandis, secondMandiId],
  );

  const applySampleDefaults = (targetCropId: string, targetMandiId: string, qtyVal: number) => {
    const prices = getLatestPricesForCrop(targetCropId);
    const match = prices.find((p) => p.mandiId === targetMandiId) ?? prices[0];
    const mandiObj = allMandis.find((m) => m.id === targetMandiId) ?? allMandis[0];
    const modal = match?.modalPrice ?? 2000;
    const safeQty = Number.isFinite(qtyVal) && qtyVal > 0 ? qtyVal : 10;
    const defaults = estimateDefaultExpensesForMandi(mandiObj, safeQty, modal);

    setPriceStr(String(modal));
    setTransportStr(String(defaults.transportationExpense));
    setLoadingStr(String(defaults.loadingUnloadingExpense));
    setOtherStr(String(defaults.otherDeductions));

    const alt = prices.find((p) => p.mandiId !== mandiObj.id);
    if (alt) {
      setSecondMandiId(alt.mandiId);
      setSecondPriceStr(String(alt.modalPrice));
    }
  };

  useEffect(() => {
    const qty = parseSafeNonNegativeNumber(quantityStr);
    applySampleDefaults(cropId, mandiId, qty);
  }, [cropId, mandiId]); // eslint-disable-line react-hooks/exhaustive-deps

  const calcResponse = useMemo(() => {
    return calculateProfit({
      cropId,
      mandiId,
      quantityQuintals: parseSafeNonNegativeNumber(quantityStr),
      sellingPricePerQuintal: parseSafeNonNegativeNumber(priceStr),
      transportationExpense: parseSafeNonNegativeNumber(transportStr),
      loadingUnloadingExpense: parseSafeNonNegativeNumber(loadingStr),
      otherDeductions: parseSafeNonNegativeNumber(otherStr),
    });
  }, [cropId, mandiId, quantityStr, priceStr, transportStr, loadingStr, otherStr]);

  const secondCalcResponse = useMemo(() => {
    const qty = parseSafeNonNegativeNumber(quantityStr);
    const secondPrice = parseSafeNonNegativeNumber(secondPriceStr);
    const safeQty = Number.isFinite(qty) && qty > 0 ? qty : 10;
    const safePrice = Number.isFinite(secondPrice) && secondPrice > 0 ? secondPrice : 0;
    const defaults = estimateDefaultExpensesForMandi(secondMandi, safeQty, safePrice);
    return calculateProfit({
      cropId,
      mandiId: secondMandi.id,
      quantityQuintals: qty,
      sellingPricePerQuintal: secondPrice,
      ...defaults,
    });
  }, [cropId, secondMandi, quantityStr, secondPriceStr]);

  const fieldError = (field: string): string | null => {
    const issue = calcResponse.issues.find((i) => i.field === field);
    return issue ? t(issue.messageKey) : null;
  };

  const result = calcResponse.result;
  const secondResult = secondCalcResponse.result;
  const [serverVerified, setServerVerified] = useState(false);

  useEffect(() => {
    if (!calcResponse.valid || !calcResponse.result) {
      setServerVerified(false);
      return;
    }
    let cancelled = false;
    void verifyProfitOnServer({
      cropId,
      mandiId,
      quantityQuintals: parseSafeNonNegativeNumber(quantityStr),
      sellingPricePerQuintal: parseSafeNonNegativeNumber(priceStr),
      transportationExpense: parseSafeNonNegativeNumber(transportStr),
      loadingUnloadingExpense: parseSafeNonNegativeNumber(loadingStr),
      otherDeductions: parseSafeNonNegativeNumber(otherStr),
    }).then((res) => {
      if (!cancelled) {
        setServerVerified(res.verified);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    calcResponse.valid,
    calcResponse.result,
    cropId,
    mandiId,
    quantityStr,
    priceStr,
    transportStr,
    loadingStr,
    otherStr,
  ]);

  const netDiff =
    result && secondResult ? result.estimatedNetRevenue - secondResult.estimatedNetRevenue : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F3D24] sm:text-3xl">
          {t('calculator.title')}
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">{t('calculator.subtitle')}</p>
      </div>

      <SampleDataBanner />

      <div
        role="note"
        className="rounded-xl border border-[#15803D]/25 bg-[#ECFDF5] px-4 py-3 text-sm text-[#0F3D24]"
      >
        {t('calculator.estimateBanner')}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form Inputs */}
        <Card className="lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#0F3D24]">{t('calculator.inputsTitle')}</h2>
            <button
              type="button"
              onClick={() =>
                applySampleDefaults(cropId, mandiId, parseSafeNonNegativeNumber(quantityStr))
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] px-3 py-1.5 text-xs font-semibold text-[#0F3D24] hover:bg-[#EDE8DC]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              {t('calculator.applySampleDefaults')}
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
              {t('calculator.cropLabel')}
              <select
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
              {t('calculator.mandiLabel')}
              <select
                value={mandiId}
                onChange={(e) => setMandiId(e.target.value)}
                className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm font-medium text-[#1E2522]"
              >
                {allMandis.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.district})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
              {t('calculator.quantityLabel')}
              <input
                type="number"
                inputMode="decimal"
                step="0.5"
                value={quantityStr}
                onChange={(e) => setQuantityStr(e.target.value)}
                aria-invalid={Boolean(fieldError('quantityQuintals'))}
                className={`mt-1 min-h-[44px] rounded-xl border px-3 text-sm font-medium text-[#1E2522] ${
                  fieldError('quantityQuintals')
                    ? 'border-rose-500 bg-rose-50'
                    : 'border-[#D5CEBE] bg-[#FAF9F5]'
                }`}
              />
              {fieldError('quantityQuintals') && (
                <span className="mt-1 text-xs text-rose-700">{fieldError('quantityQuintals')}</span>
              )}
            </label>

            <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
              {t('calculator.sellingPriceLabel')}
              <input
                type="number"
                inputMode="decimal"
                step="10"
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                aria-invalid={Boolean(fieldError('sellingPricePerQuintal'))}
                className={`mt-1 min-h-[44px] rounded-xl border px-3 text-sm font-medium text-[#1E2522] ${
                  fieldError('sellingPricePerQuintal')
                    ? 'border-rose-500 bg-rose-50'
                    : 'border-[#D5CEBE] bg-[#FAF9F5]'
                }`}
              />
              {fieldError('sellingPricePerQuintal') && (
                <span className="mt-1 text-xs text-rose-700">
                  {fieldError('sellingPricePerQuintal')}
                </span>
              )}
            </label>

            <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
              {t('calculator.transportLabel')}
              <input
                type="number"
                inputMode="decimal"
                step="10"
                value={transportStr}
                onChange={(e) => setTransportStr(e.target.value)}
                aria-invalid={Boolean(fieldError('transportationExpense'))}
                className={`mt-1 min-h-[44px] rounded-xl border px-3 text-sm font-medium text-[#1E2522] ${
                  fieldError('transportationExpense')
                    ? 'border-rose-500 bg-rose-50'
                    : 'border-[#D5CEBE] bg-[#FAF9F5]'
                }`}
              />
              {fieldError('transportationExpense') && (
                <span className="mt-1 text-xs text-rose-700">
                  {fieldError('transportationExpense')}
                </span>
              )}
            </label>

            <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
              {t('calculator.loadingLabel')}
              <input
                type="number"
                inputMode="decimal"
                step="10"
                value={loadingStr}
                onChange={(e) => setLoadingStr(e.target.value)}
                aria-invalid={Boolean(fieldError('loadingUnloadingExpense'))}
                className={`mt-1 min-h-[44px] rounded-xl border px-3 text-sm font-medium text-[#1E2522] ${
                  fieldError('loadingUnloadingExpense')
                    ? 'border-rose-500 bg-rose-50'
                    : 'border-[#D5CEBE] bg-[#FAF9F5]'
                }`}
              />
              {fieldError('loadingUnloadingExpense') && (
                <span className="mt-1 text-xs text-rose-700">
                  {fieldError('loadingUnloadingExpense')}
                </span>
              )}
            </label>

            <label className="flex flex-col text-xs font-semibold text-[#4B5563] sm:col-span-2">
              {t('calculator.otherDeductionsLabel')}
              <input
                type="number"
                inputMode="decimal"
                step="10"
                value={otherStr}
                onChange={(e) => setOtherStr(e.target.value)}
                aria-invalid={Boolean(fieldError('otherDeductions'))}
                className={`mt-1 min-h-[44px] rounded-xl border px-3 text-sm font-medium text-[#1E2522] ${
                  fieldError('otherDeductions')
                    ? 'border-rose-500 bg-rose-50'
                    : 'border-[#D5CEBE] bg-[#FAF9F5]'
                }`}
              />
              {fieldError('otherDeductions') && (
                <span className="mt-1 text-xs text-rose-700">{fieldError('otherDeductions')}</span>
              )}
            </label>
          </div>

          <p className="mt-4 rounded-xl bg-[#FAF9F5] p-3 text-xs text-[#4B5563]">
            {t('calculator.formulaNote')}
          </p>
        </Card>

        {/* Results Panel */}
        <Card className="lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F3D24]">
              <Calculator className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
              {t('calculator.resultsTitle')}
            </h2>
            {serverVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#0F3D24]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                {t('common.serverVerified')}
              </span>
            )}
          </div>

          {!result ? (
            <div
              role="alert"
              className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
              <div>
                <p className="font-bold">{t('calculator.invalidStateTitle')}</p>
                <p className="mt-1">{t('calculator.invalidStateDesc')}</p>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#0F3D24] p-4 text-white">
                  <p className="text-xs font-medium text-emerald-100">
                    {t('calculator.estimatedNetRevenue')}
                  </p>
                  <p className="font-mono-num mt-1 text-2xl font-extrabold">
                    {formatINR(result.estimatedNetRevenue, language)}
                  </p>
                  <p className="mt-1 text-xs text-emerald-200">
                    {t('calculator.netMargin')}: {result.netMarginPct.toFixed(1)}%
                  </p>
                </div>

                <div className="rounded-2xl border border-[#15803D]/30 bg-[#ECFDF5] p-4">
                  <p className="text-xs font-medium text-[#0F3D24]">
                    {t('calculator.netPerQuintal')}
                  </p>
                  <p className="font-mono-num mt-1 text-2xl font-extrabold text-[#0F3D24]">
                    {formatINR(result.netRealizationPerQuintal, language)}
                  </p>
                  <p className="mt-1 text-xs text-[#4B5563]">
                    {t('calculator.expenseShare')}: {result.expenseSharePct.toFixed(1)}%
                  </p>
                </div>
              </div>

              <dl className="divide-y divide-[#EDE8DC] rounded-xl border border-[#E2DDD0] bg-[#FAF9F5] px-4 text-sm">
                <div className="flex justify-between py-3">
                  <dt className="font-medium text-[#4B5563]">{t('calculator.grossRevenue')}</dt>
                  <dd className="font-mono-num font-bold text-[#1E2522]">
                    {formatINR(result.grossRevenue, language)}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#4B5563]">{t('calculator.transportLabel')}</dt>
                  <dd className="font-mono-num text-rose-800">
                    -{formatINR(result.breakdown.transportation, language)}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#4B5563]">{t('calculator.loadingLabel')}</dt>
                  <dd className="font-mono-num text-rose-800">
                    -{formatINR(result.breakdown.loadingUnloading, language)}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#4B5563]">{t('calculator.otherDeductionsLabel')}</dt>
                  <dd className="font-mono-num text-rose-800">
                    -{formatINR(result.breakdown.otherDeductions, language)}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="font-semibold text-[#1E2522]">{t('calculator.totalExpenses')}</dt>
                  <dd className="font-mono-num font-bold text-rose-900">
                    -{formatINR(result.totalExpenses, language)}
                  </dd>
                </div>
              </dl>

              {/* Expense Proportion Bar */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                  {t('calculator.breakdownTitle')}
                </p>
                <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#EDE8DC]">
                  <div
                    className="bg-[#15803D]"
                    style={{
                      width: `${Math.max(0, Math.min(100, result.netMarginPct))}%`,
                    }}
                    title={t('calculator.estimatedNetRevenue')}
                  />
                  <div
                    className="bg-amber-500"
                    style={{
                      width: `${Math.max(0, Math.min(100, result.expenseSharePct))}%`,
                    }}
                    title={t('calculator.totalExpenses')}
                  />
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Two-Mandi Profit Comparison */}
      <Card>
        <h2 className="text-lg font-bold text-[#0F3D24]">{t('calculator.compareSectionTitle')}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('calculator.secondMandiLabel')}
            <select
              value={secondMandiId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSecondMandiId(nextId);
                const match = cropPrices.find((p) => p.mandiId === nextId);
                if (match) setSecondPriceStr(String(match.modalPrice));
              }}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-white px-3 text-sm text-[#1E2522]"
            >
              {allMandis.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.district})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-xs font-semibold text-[#4B5563]">
            {t('calculator.secondMandiPriceLabel')}
            <input
              type="number"
              inputMode="decimal"
              value={secondPriceStr}
              onChange={(e) => setSecondPriceStr(e.target.value)}
              className="mt-1 min-h-[44px] rounded-xl border border-[#D5CEBE] bg-[#FAF9F5] px-3 text-sm text-[#1E2522]"
            />
          </label>
        </div>

        {result && secondResult && netDiff !== null && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div
              className={`rounded-xl border p-4 ${
                netDiff >= 0 ? 'border-[#15803D] bg-[#ECFDF5]' : 'border-[#E2DDD0] bg-[#FAF9F5]'
              }`}
            >
              <p className="text-sm font-bold text-[#0F3D24]">{selectedMandi.name}</p>
              <p className="font-mono-num mt-1 text-xl font-extrabold text-[#1E2522]">
                {formatINR(result.estimatedNetRevenue, language)}
              </p>
              <p className="text-xs text-[#4B5563]">
                {t('calculator.netPerQuintal')}:{' '}
                {formatINR(result.netRealizationPerQuintal, language)}
              </p>
              {netDiff > 0 && (
                <p className="mt-2 text-xs font-bold text-[#15803D]">
                  {t('calculator.betterOption', { diff: formatINR(netDiff, language) })}
                </p>
              )}
            </div>

            <div
              className={`rounded-xl border p-4 ${
                netDiff < 0 ? 'border-[#15803D] bg-[#ECFDF5]' : 'border-[#E2DDD0] bg-[#FAF9F5]'
              }`}
            >
              <p className="text-sm font-bold text-[#0F3D24]">{secondMandi.name}</p>
              <p className="font-mono-num mt-1 text-xl font-extrabold text-[#1E2522]">
                {formatINR(secondResult.estimatedNetRevenue, language)}
              </p>
              <p className="text-xs text-[#4B5563]">
                {t('calculator.netPerQuintal')}:{' '}
                {formatINR(secondResult.netRealizationPerQuintal, language)}
              </p>
              {netDiff < 0 && (
                <p className="mt-2 text-xs font-bold text-[#15803D]">
                  {t('calculator.betterOption', { diff: formatINR(Math.abs(netDiff), language) })}
                </p>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
