import en from '../../locales/en.json';
import hi from '../../locales/hi.json';
import mr from '../../locales/mr.json';
import {
  calculateProfit,
  estimateDefaultExpensesForMandi,
} from '../calculator/profitCalculatorService';
import {
  getAllCrops,
  getAllMandis,
  getEnrichedPrices,
  getLatestPricesForCrop,
  getTrendSeries,
} from '../mandi/mandiService';
import {
  clearAllLocalPreferences,
  loadPreferences,
  savePreferences,
} from '../storage/storageService';
import type { BrowserTestCaseResult, BrowserTestSuiteRun } from '../../types';
import { sanitizeSearchQuery } from '../../utils/sanitize';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [key, val] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      keys.push(...flattenKeys(val as Record<string, unknown>, next));
    } else {
      keys.push(next);
    }
  }
  return keys;
}

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

export async function runLiveBrowserTests(): Promise<BrowserTestSuiteRun> {
  const suiteStart = performance.now();
  const results: BrowserTestCaseResult[] = [];

  const tests: Array<{
    id: string;
    suite: string;
    name: string;
    fn: () => { assertions: number };
  }> = [
    {
      id: 'i18n-parity',
      suite: 'Multilingual',
      name: 'EN, HI, MR translation dictionaries have complete key parity',
      fn: () => {
        const enKeys = flattenKeys(en as unknown as Record<string, unknown>);
        const hiKeys = new Set(flattenKeys(hi as unknown as Record<string, unknown>));
        const mrKeys = new Set(flattenKeys(mr as unknown as Record<string, unknown>));
        const missingHi = enKeys.filter((k) => !hiKeys.has(k));
        const missingMr = enKeys.filter((k) => !mrKeys.has(k));
        assert(missingHi.length === 0, `Missing Hindi keys: ${missingHi.join(', ')}`);
        assert(missingMr.length === 0, `Missing Marathi keys: ${missingMr.join(', ')}`);
        return { assertions: enKeys.length * 2 };
      },
    },
    {
      id: 'explorer-filter',
      suite: 'Mandi Explorer',
      name: 'Filters prices by state, crop, and returns empty array for unknown query',
      fn: () => {
        const mhOnions = getEnrichedPrices({
          cropId: 'onion',
          state: 'Maharashtra',
          date: '2026-12-09',
        });
        assert(mhOnions.length >= 4, 'Expected at least 4 Maharashtra onion entries');
        assert(
          mhOnions.every((e) => e.mandi.state === 'Maharashtra' && e.cropId === 'onion'),
          'Filtered results matched wrong state or crop',
        );
        const empty = getEnrichedPrices({ mandiQuery: 'NonExistentMandiXYZ' });
        assert(empty.length === 0, 'Expected 0 results for non-existent mandi');
        return { assertions: 3 };
      },
    },
    {
      id: 'comparison-net-vs-modal',
      suite: 'Mandi Comparison',
      name: 'Distinguishes highest modal rate from highest estimated net profit',
      fn: () => {
        const onionPrices = getLatestPricesForCrop('onion');
        const lasalgaon = onionPrices.find((p) => p.mandiId === 'lasalgaon-apmc');
        const azadpur = onionPrices.find((p) => p.mandiId === 'azadpur-mandi');
        assert(Boolean(lasalgaon && azadpur), 'Lasalgaon and Azadpur onion entries missing');

        const lExp = estimateDefaultExpensesForMandi(lasalgaon!.mandi, 10, lasalgaon!.modalPrice);
        const aExp = estimateDefaultExpensesForMandi(azadpur!.mandi, 10, azadpur!.modalPrice);
        const lNet = calculateProfit({
          cropId: 'onion',
          mandiId: lasalgaon!.mandiId,
          quantityQuintals: 10,
          sellingPricePerQuintal: lasalgaon!.modalPrice,
          ...lExp,
        });
        const aNet = calculateProfit({
          cropId: 'onion',
          mandiId: azadpur!.mandiId,
          quantityQuintals: 10,
          sellingPricePerQuintal: azadpur!.modalPrice,
          ...aExp,
        });
        assert(
          azadpur!.modalPrice > lasalgaon!.modalPrice,
          'Expected Azadpur modal price to exceed Lasalgaon',
        );
        assert(
          (lNet.result?.estimatedNetRevenue ?? 0) > (aNet.result?.estimatedNetRevenue ?? 0),
          'Expected Lasalgaon net earnings to exceed Azadpur after transport & fees',
        );
        return { assertions: 3 };
      },
    },
    {
      id: 'calculator-validation',
      suite: 'Profit Calculator',
      name: 'Calculates net earnings accurately and blocks zero/negative inputs',
      fn: () => {
        const valid = calculateProfit({
          cropId: 'wheat',
          mandiId: 'pune-gultekdi',
          quantityQuintals: 10,
          sellingPricePerQuintal: 2800,
          transportationExpense: 1200,
          loadingUnloadingExpense: 300,
          otherDeductions: 500,
        });
        assert(valid.valid && valid.result !== null, 'Expected valid calculation');
        assert(valid.result!.grossRevenue === 28000, 'Gross revenue mismatch');
        assert(valid.result!.totalExpenses === 2000, 'Total expenses mismatch');
        assert(valid.result!.estimatedNetRevenue === 26000, 'Net revenue mismatch');
        assert(valid.result!.netRealizationPerQuintal === 2600, 'Net per quintal mismatch');

        const zeroQty = calculateProfit({
          cropId: 'wheat',
          mandiId: 'pune-gultekdi',
          quantityQuintals: 0,
          sellingPricePerQuintal: 2800,
          transportationExpense: 0,
          loadingUnloadingExpense: 0,
          otherDeductions: 0,
        });
        assert(!zeroQty.valid && zeroQty.result === null, 'Zero quantity must be rejected');

        const negativeExp = calculateProfit({
          cropId: 'wheat',
          mandiId: 'pune-gultekdi',
          quantityQuintals: 5,
          sellingPricePerQuintal: 2800,
          transportationExpense: -100,
          loadingUnloadingExpense: 0,
          otherDeductions: 0,
        });
        assert(!negativeExp.valid, 'Negative expense must be rejected');
        return { assertions: 7 };
      },
    },
    {
      id: 'trends-consistency',
      suite: 'Price Trends',
      name: 'Daily, weekly, and monthly trends derive from underlying price records',
      fn: () => {
        const daily = getTrendSeries('lasalgaon-apmc', 'onion', 'daily');
        const weekly = getTrendSeries('lasalgaon-apmc', 'onion', 'weekly');
        const monthly = getTrendSeries('lasalgaon-apmc', 'onion', 'monthly');
        assert(daily.length === 14, 'Expected 14 daily points');
        assert(weekly.length === 4, 'Expected 4 weekly buckets');
        assert(monthly.length >= 2, 'Expected at least 2 monthly buckets');
        assert(
          daily[daily.length - 1].modalPrice === 2180,
          'Latest daily point must match Lasalgaon Onion modalPrice',
        );
        return { assertions: 4 };
      },
    },
    {
      id: 'security-sanitization',
      suite: 'Security',
      name: 'Sanitizes angle brackets and control chars in search input',
      fn: () => {
        const sanitized = sanitizeSearchQuery('<script>alert(1)</script>\u0000Onion');
        assert(!sanitized.includes('<') && !sanitized.includes('>'), 'Angle brackets not stripped');
        assert(!sanitized.includes('\u0000'), 'Null control byte not stripped');
        return { assertions: 2 };
      },
    },
    {
      id: 'storage-persistence',
      suite: 'Persistence',
      name: 'Saves and restores user preferences safely in LocalStorage',
      fn: () => {
        const snapshot = loadPreferences();
        const savedOk = savePreferences({
          ...snapshot,
          preferredCropId: 'turmeric',
        });
        assert(savedOk, 'Expected savePreferences to return true');
        const reloaded = loadPreferences();
        assert(reloaded.preferredCropId === 'turmeric', 'Expected saved crop to persist');
        // Restore original preferences cleanly
        savePreferences(snapshot);
        assert(typeof clearAllLocalPreferences === 'function', 'Clear handler available');
        return { assertions: 3 };
      },
    },
    {
      id: 'dataset-completeness',
      suite: 'Dataset Integrity',
      name: 'Includes 12+ crops and Maharashtra + regional mandis',
      fn: () => {
        const crops = getAllCrops();
        const mandis = getAllMandis();
        assert(crops.length >= 12, 'Expected at least 12 crops');
        assert(
          mandis.some((m) => m.name.includes('Lasalgaon')),
          'Lasalgaon missing',
        );
        assert(
          mandis.some((m) => m.name.includes('Pune')),
          'Pune missing',
        );
        assert(
          mandis.some((m) => m.name.includes('Nagpur')),
          'Nagpur missing',
        );
        return { assertions: 4 };
      },
    },
    {
      id: 'dom-accessibility',
      suite: 'Accessibility',
      name: 'Active page exposes semantic landmarks and valid html lang attribute',
      fn: () => {
        const mainEl = document.querySelector('main');
        const headerEl = document.querySelector('header');
        const navEl = document.querySelector('nav');
        const lang = document.documentElement.lang;
        assert(Boolean(mainEl), 'Missing <main> landmark');
        assert(Boolean(headerEl), 'Missing <header> landmark');
        assert(Boolean(navEl), 'Missing <nav> landmark');
        assert(lang === 'en' || lang === 'hi' || lang === 'mr', `Unexpected html lang: ${lang}`);
        return { assertions: 4 };
      },
    },
  ];

  for (const testCase of tests) {
    const t0 = performance.now();
    try {
      const { assertions } = testCase.fn();
      results.push({
        id: testCase.id,
        suite: testCase.suite,
        name: testCase.name,
        status: 'passed',
        durationMs: Math.max(0.1, Number((performance.now() - t0).toFixed(2))),
        assertions,
      });
    } catch (err) {
      results.push({
        id: testCase.id,
        suite: testCase.suite,
        name: testCase.name,
        status: 'failed',
        durationMs: Math.max(0.1, Number((performance.now() - t0).toFixed(2))),
        assertions: 0,
        errorMessage: err instanceof Error ? err.message : 'Test failed',
      });
    }
  }

  const passed = results.filter((r) => r.status === 'passed').length;
  const failed = results.filter((r) => r.status === 'failed').length;
  const skipped = results.filter((r) => r.status === 'skipped').length;

  return {
    executedAt: new Date().toISOString(),
    environment: 'browser_runtime',
    total: results.length,
    passed,
    failed,
    skipped,
    durationMs: Number((performance.now() - suiteStart).toFixed(2)),
    results,
  };
}
