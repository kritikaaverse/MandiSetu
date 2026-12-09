import type { DailyPricePoint, PriceTrendRecord } from '../../types';
import { MOCK_PRICE_ENTRIES } from './prices';

/**
 * Generates deterministic 60-day daily price histories anchored strictly to each
 * latest mandi-crop entry in MOCK_PRICE_ENTRIES so charts always reflect the
 * underlying sample dataset (no disconnected hardcoded chart numbers).
 */
function buildDeterministicSeries(
  mandiId: string,
  cropId: string,
  latestModal: number,
  latestMin: number,
  latestMax: number,
  latestArrivals: number,
): DailyPricePoint[] {
  const seedBase = `${mandiId}:${cropId}`.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const totalDays = 60;
  const endDate = new Date('2026-12-09T00:00:00+05:30');
  const spreadLow = Math.max(40, latestModal - latestMin);
  const spreadHigh = Math.max(40, latestMax - latestModal);
  const points: DailyPricePoint[] = [];

  for (let offset = totalDays - 1; offset >= 0; offset--) {
    const d = new Date(endDate);
    d.setDate(endDate.getDate() - offset);
    const isoDate = d.toISOString().slice(0, 10);

    if (offset === 0) {
      points.push({
        date: isoDate,
        minPrice: latestMin,
        modalPrice: latestModal,
        maxPrice: latestMax,
        arrivalsQuintals: latestArrivals,
      });
      continue;
    }

    // Smooth seasonal wave + slight drift anchored to latestModal
    const wave = Math.sin((offset + (seedBase % 11)) * 0.27) * 0.045;
    const drift = -0.0012 * offset * ((seedBase % 3) - 0.5);
    const factor = Math.max(0.84, Math.min(1.14, 1 + wave + drift));

    const modalPrice = Math.round((latestModal * factor) / 5) * 5;
    const minPrice = Math.max(
      50,
      Math.round((modalPrice - spreadLow * (0.9 + (offset % 3) * 0.05)) / 5) * 5,
    );
    const maxPrice = Math.round((modalPrice + spreadHigh * (0.92 + (offset % 4) * 0.04)) / 5) * 5;
    const arrivalWave = 1 + Math.cos((offset + seedBase) * 0.35) * 0.18;
    const arrivalsQuintals = Math.max(200, Math.round((latestArrivals * arrivalWave) / 10) * 10);

    points.push({
      date: isoDate,
      minPrice,
      modalPrice,
      maxPrice,
      arrivalsQuintals,
    });
  }

  return points;
}

const latestEntries = MOCK_PRICE_ENTRIES.filter((entry) => entry.date === '2026-12-09');

export const MOCK_TREND_RECORDS: PriceTrendRecord[] = latestEntries.map((entry) => ({
  mandiId: entry.mandiId,
  cropId: entry.cropId,
  points: buildDeterministicSeries(
    entry.mandiId,
    entry.cropId,
    entry.modalPrice,
    entry.minPrice,
    entry.maxPrice,
    entry.arrivalsQuintals ?? 2500,
  ),
}));
