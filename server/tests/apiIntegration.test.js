import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { ensureSeedData } from '../src/data/seed.js';

let app;
let farmerToken;
let buyerToken;

describe('Core Modules End-to-End Integration', () => {
  beforeAll(async () => {
    await connectDatabase({ forceMemory: true });
    await ensureSeedData();
    app = createApp();

    const fRes = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'farmer@agrisaathi.in', password: 'Demo@1234' });
    farmerToken = fRes.body.token;

    const bRes = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'buyer@agrisaathi.in', password: 'Demo@1234' });
    buyerToken = bRes.body.token;
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('returns crop recommendations with missing-input flags and explanations', async () => {
    const res = await request(app)
      .post('/api/crops/recommend')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        season: 'Rabi',
        plotSizeAcres: 3,
        soilType: 'alluvial',
        water: 'canal',
      });

    expect(res.status).toBe(200);
    expect(res.body.recommendations.length).toBeGreaterThan(0);
    expect(res.body.missingInputs).toContain('soil pH');
    expect(res.body.recommendations[0].reasons.length).toBeGreaterThan(0);
  });

  it('generates sourced soil advice and persists record', async () => {
    const res = await request(app)
      .post('/api/soil/advice')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        crop: 'Wheat',
        soilType: 'alluvial',
        pH: 7.1,
        N: 190,
        P: 8,
        K: 150,
        units: 'kg/ha',
        saveRecord: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.advisorOutput.safetyDisclaimer).toContain('Advisory Only');
    expect(res.body.record.readings.N).toBe(190);
  });

  it('handles marketplace listing, order acceptance, and stock reduction', async () => {
    const listRes = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        crop: 'Organic Wheat',
        quantity: 20,
        unit: 'quintal',
        price: 2600,
        availabilityDate: '2026-12-01',
        region: 'Punjab',
      });
    expect(listRes.status).toBe(201);
    const listingId = listRes.body.listing._id;

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        listingId,
        quantity: 5,
        offeredPricePerUnit: 2550,
        message: 'Need 5 quintals',
      });
    expect(orderRes.status).toBe(201);
    const orderId = orderRes.body.order._id;

    // Buyer cannot accept own order
    const invalidAccept = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'accepted' });
    expect(invalidAccept.status).toBe(403);

    // Farmer accepts order -> remaining quantity drops to 15
    const acceptRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'accepted' });
    expect(acceptRes.status).toBe(200);

    const updatedListing = await request(app).get(`/api/listings/${listingId}`);
    expect(updatedListing.body.listing.quantityRemaining).toBe(15);
  });
});
