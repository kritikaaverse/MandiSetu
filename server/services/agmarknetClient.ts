import { MOCK_CROPS } from '../../src/data/mock/crops';
import { MOCK_MANDIS } from '../../src/data/mock/mandis';
import type { Crop, Mandi, MandiPriceEntry } from '../../src/types';
import type { ServerConfig } from '../config';

export interface LiveFeedResult {
  sourceType: 'agmarknet_live' | 'sample';
  fetchedAt: string;
  entries: Array<MandiPriceEntry & { crop: Crop; mandi: Mandi }>;
}

interface DataGovRecord {
  state?: string;
  district?: string;
  market?: string;
  commodity?: string;
  variety?: string;
  grade?: string;
  arrival_date?: string;
  min_price?: string | number;
  max_price?: string | number;
  modal_price?: string | number;
}

interface CacheEntry {
  expiresAt: number;
  result: LiveFeedResult;
}

let cachedLiveFeed: CacheEntry | null = null;
const CACHE_TTL_MS = 5 * 60_000;

function normalizeDate(raw?: string): string {
  if (!raw) return new Date().toISOString().slice(0, 10);
  // data.gov.in typically uses DD/MM/YYYY
  const slashMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (slashMatch) {
    return `${slashMatch[3]}-${slashMatch[2]}-${slashMatch[1]}`;
  }
  return raw.slice(0, 10);
}

function matchCrop(commodity?: string): Crop | null {
  if (!commodity) return null;
  const lower = commodity.toLowerCase();
  return (
    MOCK_CROPS.find(
      (c) =>
        lower.includes(c.id) ||
        lower.includes(c.slug) ||
        (c.id === 'gram' && lower.includes('bengal gram')),
    ) ?? null
  );
}

function matchOrCreateMandi(record: DataGovRecord, cropId: string): Mandi {
  const marketName = (record.market ?? 'Regional APMC').trim();
  const district = (record.district ?? 'Unknown').trim();
  const state = (record.state ?? 'India').trim();
  const lowerMarket = marketName.toLowerCase();

  const existing = MOCK_MANDIS.find(
    (m) =>
      m.name.toLowerCase().includes(lowerMarket) ||
      (m.district.toLowerCase() === district.toLowerCase() &&
        m.state.toLowerCase() === state.toLowerCase()),
  );
  if (existing) return existing;

  const slug = `${state}-${district}-${marketName}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

  return {
    id: slug || 'external-apmc',
    name: marketName,
    state,
    district,
    address: `${marketName}, ${district}, ${state}`,
    pinCode: '—',
    coordinates: { lat: 19.7515, lng: 75.7139 },
    indicativeTransportPerQuintal: 140,
    indicativeLoadingPerQuintal: 25,
    indicativeMarketFeePct: 2.0,
    marketHours: '08:00 - 17:00',
    marketDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    facilities: ['APMC Auction'],
    supportedCropIds: [cropId],
  };
}

/**
 * Fetches live mandi price records from India's Open Government Data (data.gov.in AGMARKNET)
 * strictly when DATA_GOV_API_KEY is configured server-side. Returns null when unavailable.
 */
export async function fetchLiveAgmarknetPrices(
  config: ServerConfig,
): Promise<LiveFeedResult | null> {
  if (config.dataMode === 'sample' || !config.dataGovApiKey) {
    return null;
  }

  const now = Date.now();
  if (cachedLiveFeed && now < cachedLiveFeed.expiresAt) {
    return cachedLiveFeed.result;
  }

  const url = new URL(
    `https://api.data.gov.in/resource/${encodeURIComponent(config.dataGovResourceId)}`,
  );
  url.searchParams.set('api-key', config.dataGovApiKey);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '100');
  url.searchParams.set('filters[state]', 'Maharashtra');

  try {
    const response = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as { records?: DataGovRecord[] };
    const records = Array.isArray(payload.records) ? payload.records : [];
    const entries: Array<MandiPriceEntry & { crop: Crop; mandi: Mandi }> = [];

    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      const crop = matchCrop(rec.commodity);
      if (!crop) continue;

      const minPrice = Number(rec.min_price);
      const maxPrice = Number(rec.max_price);
      const modalPrice = Number(rec.modal_price);
      if (!Number.isFinite(modalPrice) || modalPrice <= 0) continue;

      const mandi = matchOrCreateMandi(rec, crop.id);
      const isoDate = normalizeDate(rec.arrival_date);

      entries.push({
        id: `live-${mandi.id}-${crop.id}-${i}`,
        mandiId: mandi.id,
        cropId: crop.id,
        date: isoDate,
        minPrice: Number.isFinite(minPrice) && minPrice > 0 ? minPrice : modalPrice,
        maxPrice: Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : modalPrice,
        modalPrice,
        arrivalsQuintals: null,
        grade: rec.grade?.trim() || rec.variety?.trim() || null,
        previousModalPrice: modalPrice,
        updatedAt: new Date().toISOString(),
        sourceType: 'sample', // normalized type; response envelope carries sourceType: 'agmarknet_live'
        crop,
        mandi,
      });
    }

    if (entries.length === 0) return null;

    const result: LiveFeedResult = {
      sourceType: 'agmarknet_live',
      fetchedAt: new Date().toISOString(),
      entries,
    };
    cachedLiveFeed = { expiresAt: now + CACHE_TTL_MS, result };
    return result;
  } catch {
    return null;
  }
}

export function clearLiveCacheForTests(): void {
  cachedLiveFeed = null;
}
