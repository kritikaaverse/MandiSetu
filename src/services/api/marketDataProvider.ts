import { MOCK_CROPS } from '../../data/mock/crops';
import { MOCK_MANDIS } from '../../data/mock/mandis';
import { MOCK_PRICE_ENTRIES } from '../../data/mock/prices';
import { MOCK_TREND_RECORDS } from '../../data/mock/trends';
import type { Crop, Mandi, MandiPriceEntry, PriceTrendRecord } from '../../types';

export interface MarketDataProvider {
  getCrops(): Crop[];
  getMandis(): Mandi[];
  getPriceEntries(): MandiPriceEntry[];
  getTrendRecords(): PriceTrendRecord[];
}

/**
 * Local sample data provider.
 * Replace this implementation with an authenticated HTTP client when connecting a backend API.
 */
class SampleMarketDataProvider implements MarketDataProvider {
  getCrops(): Crop[] {
    return MOCK_CROPS;
  }

  getMandis(): Mandi[] {
    return MOCK_MANDIS;
  }

  getPriceEntries(): MandiPriceEntry[] {
    return MOCK_PRICE_ENTRIES;
  }

  getTrendRecords(): PriceTrendRecord[] {
    return MOCK_TREND_RECORDS;
  }
}

export const marketDataProvider: MarketDataProvider = new SampleMarketDataProvider();
