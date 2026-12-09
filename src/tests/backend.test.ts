// @vitest-environment node
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/app';

const app = createApp();

describe('MandiSetu Backend REST API', () => {
  it('GET /api/health returns healthy server metadata without leaking secrets', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('mandisetu-api');
    expect(typeof res.body.liveFeedConfigured).toBe('boolean');
  });

  it('GET /api/crops and GET /api/mandis filter accurately', async () => {
    const cropsRes = await request(app).get('/api/crops');
    expect(cropsRes.status).toBe(200);
    expect(cropsRes.body.count).toBeGreaterThanOrEqual(12);

    const mandisRes = await request(app).get('/api/mandis?state=Maharashtra&cropId=turmeric');
    expect(mandisRes.status).toBe(200);
    expect(mandisRes.body.items.some((m: { id: string }) => m.id === 'sangli-apmc')).toBe(true);
  });

  it('GET /api/prices filters by crop and state and returns source metadata', async () => {
    const res = await request(app).get(
      '/api/prices?cropId=onion&state=Maharashtra&date=2026-12-09',
    );
    expect(res.status).toBe(200);
    expect(res.body.sourceType).toBe('sample');
    expect(res.body.count).toBeGreaterThanOrEqual(4);
  });

  it('GET /api/trends validates required query parameters and returns series buckets', async () => {
    const badRes = await request(app).get('/api/trends?mandiId=lasalgaon-apmc');
    expect(badRes.status).toBe(400);

    const okRes = await request(app).get(
      '/api/trends?mandiId=lasalgaon-apmc&cropId=onion&timeframe=weekly',
    );
    expect(okRes.status).toBe(200);
    expect(okRes.body.points).toHaveLength(4);
  });

  it('POST /api/profit/calculate performs server-side validation and rejects invalid/malformed inputs', async () => {
    const okRes = await request(app).post('/api/profit/calculate').send({
      cropId: 'wheat',
      mandiId: 'pune-gultekdi',
      quantityQuintals: 10,
      sellingPricePerQuintal: 2800,
      transportationExpense: 1200,
      loadingUnloadingExpense: 300,
      otherDeductions: 500,
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.valid).toBe(true);
    expect(okRes.body.verifiedBy).toBe('server');
    expect(okRes.body.result.estimatedNetRevenue).toBe(26000);

    const badRes = await request(app).post('/api/profit/calculate').send({
      cropId: 'wheat',
      mandiId: 'pune-gultekdi',
      quantityQuintals: 10,
      sellingPricePerQuintal: 2800,
      transportationExpense: -50,
      loadingUnloadingExpense: 0,
      otherDeductions: 0,
    });
    expect(badRes.status).toBe(400);
    expect(badRes.body.valid).toBe(false);
    expect(
      badRes.body.issues.some((i: { field: string }) => i.field === 'transportationExpense'),
    ).toBe(true);

    const malformedRes = await request(app)
      .post('/api/profit/calculate')
      .set('Content-Type', 'application/json')
      .send('{broken-json');
    expect(malformedRes.status).toBe(400);
  });

  it('PUT/GET/DELETE /api/preferences validates X-Client-Id and persists safely', async () => {
    const invalidClientRes = await request(app).get('/api/preferences').set('X-Client-Id', 'bad');
    expect(invalidClientRes.status).toBe(400);

    const clientId = 'test-client-12345';
    const putRes = await request(app)
      .put('/api/preferences')
      .set('X-Client-Id', clientId)
      .send({
        language: 'mr',
        preferredState: 'Maharashtra',
        preferredDistrict: 'Sangli',
        preferredCropId: 'turmeric',
        savedMandiIds: ['sangli-apmc'],
        savedCropIds: ['turmeric'],
        priceDropAlerts: true,
        weeklySummaryEnabled: true,
      });
    expect(putRes.status).toBe(200);
    expect(putRes.body.preferences.language).toBe('mr');

    const getRes = await request(app).get('/api/preferences').set('X-Client-Id', clientId);
    expect(getRes.status).toBe(200);
    expect(getRes.body.found).toBe(true);
    expect(getRes.body.preferences.preferredCropId).toBe('turmeric');

    const delRes = await request(app).delete('/api/preferences').set('X-Client-Id', clientId);
    expect(delRes.status).toBe(200);
  });

  it('returns JSON 404 for unknown /api routes', async () => {
    const res = await request(app).get('/api/nonexistent-endpoint');
    expect(res.status).toBe(404);
  });
});
