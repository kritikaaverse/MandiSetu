import { marketDataProvider } from '../api/marketDataProvider';
import type { Crop, DailyPricePoint, Mandi, MandiPriceEntry, TrendTimeframe } from '../../types';
import { sanitizeSearchQuery } from '../../utils/sanitize';

export interface PriceExplorerFilters {
  cropQuery?: string;
  mandiQuery?: string;
  cropId?: string;
  state?: string;
  district?: string;
  mandiId?: string;
  date?: string;
  sortBy?: 'modal_desc' | 'modal_asc' | 'arrivals_desc' | 'name_asc';
}

export interface EnrichedMandiPrice extends MandiPriceEntry {
  crop: Crop;
  mandi: Mandi;
}

export interface TrendBucketPoint {
  label: string;
  minPrice: number;
  modalPrice: number;
  maxPrice: number;
  arrivalsQuintals: number;
}

export function getAllCrops(): Crop[] {
  return marketDataProvider.getCrops();
}

export function getAllMandis(): Mandi[] {
  return marketDataProvider.getMandis();
}

export function getAvailableDates(): string[] {
  const dates = new Set(marketDataProvider.getPriceEntries().map((p) => p.date));
  return Array.from(dates).sort((a, b) => b.localeCompare(a));
}

export function getAvailableStates(): string[] {
  const states = new Set(marketDataProvider.getMandis().map((m) => m.state));
  return Array.from(states).sort();
}

export function getDistrictsForState(state?: string): string[] {
  const mandis = marketDataProvider.getMandis();
  const filtered = state && state !== 'ALL' ? mandis.filter((m) => m.state === state) : mandis;
  return Array.from(new Set(filtered.map((m) => m.district))).sort();
}

export function getEnrichedPrices(filters: PriceExplorerFilters = {}): EnrichedMandiPrice[] {
  const cropsById = new Map(getAllCrops().map((c) => [c.id, c]));
  const mandisById = new Map(getAllMandis().map((m) => [m.id, m]));
  const cropSearch = sanitizeSearchQuery(filters.cropQuery ?? '').toLowerCase();
  const mandiSearch = sanitizeSearchQuery(filters.mandiQuery ?? '').toLowerCase();

  const joined: EnrichedMandiPrice[] = [];

  for (const entry of marketDataProvider.getPriceEntries()) {
    const crop = cropsById.get(entry.cropId);
    const mandi = mandisById.get(entry.mandiId);
    if (!crop || !mandi) continue;

    if (filters.date && filters.date !== 'ALL' && entry.date !== filters.date) continue;
    if (filters.cropId && filters.cropId !== 'ALL' && entry.cropId !== filters.cropId) continue;
    if (filters.state && filters.state !== 'ALL' && mandi.state !== filters.state) continue;
    if (filters.district && filters.district !== 'ALL' && mandi.district !== filters.district) {
      continue;
    }
    if (filters.mandiId && filters.mandiId !== 'ALL' && mandi.id !== filters.mandiId) continue;

    if (cropSearch) {
      const matchesCrop =
        crop.id.toLowerCase().includes(cropSearch) ||
        crop.slug.toLowerCase().includes(cropSearch) ||
        (entry.grade ?? '').toLowerCase().includes(cropSearch);
      if (!matchesCrop) continue;
    }

    if (mandiSearch) {
      const matchesMandi =
        mandi.name.toLowerCase().includes(mandiSearch) ||
        mandi.district.toLowerCase().includes(mandiSearch) ||
        mandi.state.toLowerCase().includes(mandiSearch);
      if (!matchesMandi) continue;
    }

    joined.push({ ...entry, crop, mandi });
  }

  const sortBy = filters.sortBy ?? 'modal_desc';
  joined.sort((a, b) => {
    switch (sortBy) {
      case 'modal_asc':
        return a.modalPrice - b.modalPrice;
      case 'arrivals_desc':
        return (b.arrivalsQuintals ?? -1) - (a.arrivalsQuintals ?? -1);
      case 'name_asc':
        return a.mandi.name.localeCompare(b.mandi.name);
      case 'modal_desc':
      default:
        return b.modalPrice - a.modalPrice;
    }
  });

  return joined;
}

export function getLatestPricesForCrop(cropId: string): EnrichedMandiPrice[] {
  const latestDate = getAvailableDates()[0] ?? '2026-12-09';
  return getEnrichedPrices({ cropId, date: latestDate, sortBy: 'modal_desc' });
}

export function getTrendSeries(
  mandiId: string,
  cropId: string,
  timeframe: TrendTimeframe,
): TrendBucketPoint[] {
  const record = marketDataProvider
    .getTrendRecords()
    .find((r) => r.mandiId === mandiId && r.cropId === cropId);

  if (!record || record.points.length === 0) {
    return [];
  }

  const points: DailyPricePoint[] = record.points;

  if (timeframe === 'daily') {
    return points.slice(-14).map((p) => ({
      label: p.date.slice(5), // MM-DD
      minPrice: p.minPrice,
      modalPrice: p.modalPrice,
      maxPrice: p.maxPrice,
      arrivalsQuintals: p.arrivalsQuintals,
    }));
  }

  if (timeframe === 'weekly') {
    const buckets: TrendBucketPoint[] = [];
    const recent = points.slice(-28);
    for (let i = 0; i < recent.length; i += 7) {
      const slice = recent.slice(i, i + 7);
      if (slice.length === 0) continue;
      const avgModal = Math.round(
        slice.reduce((sum, item) => sum + item.modalPrice, 0) / slice.length,
      );
      const minP = Math.min(...slice.map((s) => s.minPrice));
      const maxP = Math.max(...slice.map((s) => s.maxPrice));
      const totalArr = slice.reduce((sum, item) => sum + item.arrivalsQuintals, 0);
      buckets.push({
        label: `${slice[0].date.slice(5)}`,
        minPrice: minP,
        modalPrice: avgModal,
        maxPrice: maxP,
        arrivalsQuintals: totalArr,
      });
    }
    return buckets;
  }

  // monthly: group by YYYY-MM
  const byMonth = new Map<string, DailyPricePoint[]>();
  for (const p of points) {
    const monthKey = p.date.slice(0, 7);
    const list = byMonth.get(monthKey) ?? [];
    list.push(p);
    byMonth.set(monthKey, list);
  }

  return Array.from(byMonth.entries()).map(([monthKey, items]) => ({
    label: monthKey,
    minPrice: Math.min(...items.map((i) => i.minPrice)),
    modalPrice: Math.round(items.reduce((sum, i) => sum + i.modalPrice, 0) / items.length),
    maxPrice: Math.max(...items.map((i) => i.maxPrice)),
    arrivalsQuintals: items.reduce((sum, i) => sum + i.arrivalsQuintals, 0),
  }));
}

/**
 * Haversine straight-line distance in kilometers (clearly labelled as approximate straight-line distance,
 * NOT road travel distance).
 */
export function estimateStraightLineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
