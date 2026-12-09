import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { MOCK_CROPS } from '../src/data/mock/crops';
import { MOCK_MANDIS } from '../src/data/mock/mandis';
import { calculateProfit } from '../src/services/calculator/profitCalculatorService';
import {
  getEnrichedPrices,
  getTrendSeries,
  type PriceExplorerFilters,
} from '../src/services/mandi/mandiService';
import type { ProfitCalculationInput, TrendTimeframe } from '../src/types';
import { sanitizeSearchQuery } from '../src/utils/sanitize';
import { getServerConfig } from './config';
import { createRateLimiter, safeErrorHandler, sanitizeRequestBody } from './middleware/security';
import { fetchLiveAgmarknetPrices } from './services/agmarknetClient';
import {
  deleteClientPreferences,
  getClientPreferences,
  isValidClientId,
  sanitizePreferencesInput,
  saveClientPreferences,
} from './services/preferencesStore';

export function createApp(): Express {
  const config = getServerConfig();
  const app = express();

  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'same-site' },
    }),
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (
          config.allowedOrigins.includes(origin) ||
          /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
        ) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', 'X-Client-Id'],
    }),
  );

  app.use(express.json({ limit: '16kb' }));
  app.use(createRateLimiter(config.rateLimitMax, config.rateLimitWindowMs));
  app.use(sanitizeRequestBody);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'mandisetu-api',
      dataMode: config.dataMode,
      liveFeedConfigured: Boolean(config.dataGovApiKey),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/crops', (_req, res) => {
    res.json({ count: MOCK_CROPS.length, items: MOCK_CROPS });
  });

  app.get('/api/mandis', (req, res) => {
    const state = typeof req.query.state === 'string' ? req.query.state.trim() : undefined;
    const district = typeof req.query.district === 'string' ? req.query.district.trim() : undefined;
    const cropId = typeof req.query.cropId === 'string' ? req.query.cropId.trim() : undefined;
    const q = typeof req.query.q === 'string' ? sanitizeSearchQuery(req.query.q).toLowerCase() : '';

    const items = MOCK_MANDIS.filter((m) => {
      if (state && state !== 'ALL' && m.state !== state) return false;
      if (district && district !== 'ALL' && m.district !== district) return false;
      if (cropId && cropId !== 'ALL' && !m.supportedCropIds.includes(cropId)) return false;
      if (q) {
        const hit =
          m.name.toLowerCase().includes(q) ||
          m.district.toLowerCase().includes(q) ||
          m.state.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    res.json({ count: items.length, items });
  });

  app.get('/api/prices', async (req, res, next) => {
    try {
      const filters: PriceExplorerFilters = {
        cropId: typeof req.query.cropId === 'string' ? req.query.cropId : undefined,
        state: typeof req.query.state === 'string' ? req.query.state : undefined,
        district: typeof req.query.district === 'string' ? req.query.district : undefined,
        mandiId: typeof req.query.mandiId === 'string' ? req.query.mandiId : undefined,
        date: typeof req.query.date === 'string' ? req.query.date : undefined,
        cropQuery: typeof req.query.cropQuery === 'string' ? req.query.cropQuery : undefined,
        mandiQuery: typeof req.query.mandiQuery === 'string' ? req.query.mandiQuery : undefined,
        sortBy:
          req.query.sortBy === 'modal_asc' ||
          req.query.sortBy === 'arrivals_desc' ||
          req.query.sortBy === 'name_asc'
            ? req.query.sortBy
            : 'modal_desc',
      };

      const liveFeed = await fetchLiveAgmarknetPrices(config);
      if (liveFeed) {
        const cropSearch = sanitizeSearchQuery(filters.cropQuery ?? '').toLowerCase();
        const mandiSearch = sanitizeSearchQuery(filters.mandiQuery ?? '').toLowerCase();

        const liveFiltered = liveFeed.entries.filter((entry) => {
          if (filters.cropId && filters.cropId !== 'ALL' && entry.cropId !== filters.cropId) {
            return false;
          }
          if (filters.state && filters.state !== 'ALL' && entry.mandi.state !== filters.state) {
            return false;
          }
          if (
            filters.district &&
            filters.district !== 'ALL' &&
            entry.mandi.district !== filters.district
          ) {
            return false;
          }
          if (cropSearch && !entry.cropId.includes(cropSearch)) return false;
          if (
            mandiSearch &&
            !entry.mandi.name.toLowerCase().includes(mandiSearch) &&
            !entry.mandi.district.toLowerCase().includes(mandiSearch)
          ) {
            return false;
          }
          return true;
        });

        if (liveFiltered.length > 0) {
          res.json({
            sourceType: liveFeed.sourceType,
            liveFeedUsed: true,
            updatedAt: liveFeed.fetchedAt,
            count: liveFiltered.length,
            items: liveFiltered,
          });
          return;
        }
      }

      const items = getEnrichedPrices(filters);
      res.json({
        sourceType: 'sample',
        liveFeedUsed: false,
        updatedAt: new Date().toISOString(),
        count: items.length,
        items,
      });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/trends', (req, res) => {
    const mandiId = typeof req.query.mandiId === 'string' ? req.query.mandiId.trim() : '';
    const cropId = typeof req.query.cropId === 'string' ? req.query.cropId.trim() : '';
    const timeframeRaw = typeof req.query.timeframe === 'string' ? req.query.timeframe : 'daily';

    if (!mandiId || !cropId) {
      res.status(400).json({ error: 'Both mandiId and cropId query parameters are required.' });
      return;
    }

    const timeframe: TrendTimeframe =
      timeframeRaw === 'weekly' || timeframeRaw === 'monthly' ? timeframeRaw : 'daily';

    const points = getTrendSeries(mandiId, cropId, timeframe);
    res.json({
      mandiId,
      cropId,
      timeframe,
      sourceType: 'sample',
      count: points.length,
      points,
    });
  });

  app.post('/api/profit/calculate', (req, res) => {
    const body = req.body as Partial<ProfitCalculationInput> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ valid: false, error: 'Request body must be a JSON object.' });
      return;
    }

    const input: ProfitCalculationInput = {
      cropId: typeof body.cropId === 'string' ? body.cropId.trim() : '',
      mandiId: typeof body.mandiId === 'string' ? body.mandiId.trim() : '',
      quantityQuintals: Number(body.quantityQuintals),
      sellingPricePerQuintal: Number(body.sellingPricePerQuintal),
      transportationExpense: Number(body.transportationExpense),
      loadingUnloadingExpense: Number(body.loadingUnloadingExpense),
      otherDeductions: Number(body.otherDeductions),
    };

    const computed = calculateProfit(input);
    if (!computed.valid || !computed.result) {
      res.status(400).json({
        valid: false,
        issues: computed.issues,
        result: null,
      });
      return;
    }

    res.json({
      valid: true,
      issues: [],
      result: computed.result,
      verifiedBy: 'server',
    });
  });

  app.get('/api/preferences', (req, res) => {
    const clientId = req.header('x-client-id');
    if (!isValidClientId(clientId)) {
      res.status(400).json({ error: 'Valid X-Client-Id header (8-64 safe chars) is required.' });
      return;
    }
    const prefs = getClientPreferences(clientId);
    res.json({ found: Boolean(prefs), preferences: prefs });
  });

  app.put('/api/preferences', (req, res) => {
    const clientId = req.header('x-client-id');
    if (!isValidClientId(clientId)) {
      res.status(400).json({ error: 'Valid X-Client-Id header (8-64 safe chars) is required.' });
      return;
    }
    const sanitized = sanitizePreferencesInput(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'Invalid preferences payload.' });
      return;
    }
    const saved = saveClientPreferences(clientId, sanitized);
    res.json({ saved: true, preferences: saved });
  });

  app.delete('/api/preferences', (req, res) => {
    const clientId = req.header('x-client-id');
    if (!isValidClientId(clientId)) {
      res.status(400).json({ error: 'Valid X-Client-Id header (8-64 safe chars) is required.' });
      return;
    }
    deleteClientPreferences(clientId);
    res.json({ deleted: true });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use(safeErrorHandler);
  return app;
}
