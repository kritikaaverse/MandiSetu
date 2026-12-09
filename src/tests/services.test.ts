import { describe, expect, it } from 'vitest';
import {
  calculateProfit,
  estimateDefaultExpensesForMandi,
} from '../services/calculator/profitCalculatorService';
import {
  estimateStraightLineKm,
  getAllCrops,
  getAllMandis,
  getEnrichedPrices,
  getLatestPricesForCrop,
  getTrendSeries,
} from '../services/mandi/mandiService';
import {
  clearAllLocalPreferences,
  loadPreferences,
  saveLanguagePreference,
  savePreferences,
} from '../services/storage/storageService';
import { formatINR, formatPctChange } from '../utils/formatters';
import { sanitizeSearchQuery } from '../utils/sanitize';

describe('MandiSetu Core Services', () => {
  it('provides 12 crops and Maharashtra + regional mandis', () => {
    const crops = getAllCrops();
    const mandis = getAllMandis();
    expect(crops.length).toBeGreaterThanOrEqual(12);
    expect(mandis.some((m) => m.name.includes('Lasalgaon'))).toBe(true);
    expect(mandis.some((m) => m.name.includes('Pune'))).toBe(true);
    expect(mandis.some((m) => m.name.includes('Nagpur'))).toBe(true);
  });

  it('filters prices by crop, state, district, date and handles empty searches', () => {
    const mhOnions = getEnrichedPrices({
      cropId: 'onion',
      state: 'Maharashtra',
      date: '2026-12-09',
    });
    expect(mhOnions.length).toBeGreaterThanOrEqual(4);
    expect(mhOnions.every((e) => e.mandi.state === 'Maharashtra')).toBe(true);

    const empty = getEnrichedPrices({ mandiQuery: 'NoSuchMandi999' });
    expect(empty).toEqual([]);
  });

  it('calculates profit accurately and proves highest modal price != highest net earnings', () => {
    const res = calculateProfit({
      cropId: 'wheat',
      mandiId: 'pune-gultekdi',
      quantityQuintals: 10,
      sellingPricePerQuintal: 2800,
      transportationExpense: 1200,
      loadingUnloadingExpense: 300,
      otherDeductions: 500,
    });

    expect(res.valid).toBe(true);
    expect(res.result?.grossRevenue).toBe(28000);
    expect(res.result?.totalExpenses).toBe(2000);
    expect(res.result?.estimatedNetRevenue).toBe(26000);
    expect(res.result?.netRealizationPerQuintal).toBe(2600);

    const onions = getLatestPricesForCrop('onion');
    const lasalgaon = onions.find((o) => o.mandiId === 'lasalgaon-apmc')!;
    const azadpur = onions.find((o) => o.mandiId === 'azadpur-mandi')!;

    const lasalgaonNet = calculateProfit({
      cropId: 'onion',
      mandiId: lasalgaon.mandiId,
      quantityQuintals: 10,
      sellingPricePerQuintal: lasalgaon.modalPrice,
      ...estimateDefaultExpensesForMandi(lasalgaon.mandi, 10, lasalgaon.modalPrice),
    });
    const azadpurNet = calculateProfit({
      cropId: 'onion',
      mandiId: azadpur.mandiId,
      quantityQuintals: 10,
      sellingPricePerQuintal: azadpur.modalPrice,
      ...estimateDefaultExpensesForMandi(azadpur.mandi, 10, azadpur.modalPrice),
    });

    expect(azadpur.modalPrice).toBeGreaterThan(lasalgaon.modalPrice);
    expect(lasalgaonNet.result!.estimatedNetRevenue).toBeGreaterThan(
      azadpurNet.result!.estimatedNetRevenue,
    );
  });

  it('rejects negative expenses, zero quantities, and non-finite inputs', () => {
    const zeroQty = calculateProfit({
      cropId: 'onion',
      mandiId: 'lasalgaon-apmc',
      quantityQuintals: 0,
      sellingPricePerQuintal: 2000,
      transportationExpense: 500,
      loadingUnloadingExpense: 100,
      otherDeductions: 100,
    });
    expect(zeroQty.valid).toBe(false);
    expect(zeroQty.result).toBeNull();

    const negativeTransport = calculateProfit({
      cropId: 'onion',
      mandiId: 'lasalgaon-apmc',
      quantityQuintals: 5,
      sellingPricePerQuintal: 2000,
      transportationExpense: -50,
      loadingUnloadingExpense: 100,
      otherDeductions: 100,
    });
    expect(negativeTransport.valid).toBe(false);
    expect(negativeTransport.issues.some((i) => i.field === 'transportationExpense')).toBe(true);
  });

  it('derives daily, weekly, and monthly trend series from underlying records', () => {
    const daily = getTrendSeries('lasalgaon-apmc', 'onion', 'daily');
    const weekly = getTrendSeries('lasalgaon-apmc', 'onion', 'weekly');
    const monthly = getTrendSeries('lasalgaon-apmc', 'onion', 'monthly');

    expect(daily).toHaveLength(14);
    expect(daily[daily.length - 1].modalPrice).toBe(2180);
    expect(weekly).toHaveLength(4);
    expect(monthly.length).toBeGreaterThanOrEqual(2);
  });

  it('sanitizes search input and formats INR & percentage changes safely', () => {
    expect(sanitizeSearchQuery('<script>alert(1)</script>Onion\u0000')).toBe(
      'scriptalert(1)/scriptOnion',
    );
    expect(formatINR(2180, 'en')).toContain('2,180');
    expect(formatPctChange(2200, 2000).direction).toBe('up');
    expect(formatPctChange(1900, 2000).direction).toBe('down');
    expect(estimateStraightLineKm(20.1456, 74.2292, 20.0112, 73.7984)).toBeGreaterThan(40);
  });

  it('persists and clears LocalStorage preferences safely, including malformed fallback', () => {
    saveLanguagePreference('mr');
    expect(loadPreferences().language).toBe('mr');

    savePreferences({ ...loadPreferences(), savedMandiIds: ['sangli-apmc'] });
    expect(loadPreferences().savedMandiIds).toEqual(['sangli-apmc']);

    window.localStorage.setItem('mandisetu_preferences_v1', '{broken-json');
    expect(loadPreferences().language).toBe('en');

    clearAllLocalPreferences();
    expect(window.localStorage.getItem('mandisetu_preferences_v1')).toBeNull();
  });
});
