import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { ensureSeedData } from '../src/data/seed.js';

let app;
let farmerToken;
let ownerToken;
let equipmentId;

describe('Equipment Rental Schedule Conflict Prevention', () => {
  beforeAll(async () => {
    await connectDatabase({ forceMemory: true });
    await ensureSeedData();
    app = createApp();

    const farmerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'farmer@agrisaathi.in', password: 'Demo@1234' });
    farmerToken = farmerLogin.body.token;

    const ownerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'owner@agrisaathi.in', password: 'Demo@1234' });
    ownerToken = ownerLogin.body.token;

    const equipRes = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        category: 'rotavator',
        title: 'Test Rotavator 7ft',
        hourlyRate: 450,
        dailyRate: 2400,
        location: 'Ludhiana, Punjab',
      });
    equipmentId = equipRes.body.equipment._id;
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('blocks overlapping booking dates and allows non-overlapping dates', async () => {
    const first = await request(app)
      .post('/api/rentals')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        equipmentId,
        startDate: '2026-12-10',
        endDate: '2026-12-12',
        rateType: 'daily',
        purpose: 'Field prep',
      });
    expect(first.status).toBe(201);

    const overlapping = await request(app)
      .post('/api/rentals')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        equipmentId,
        startDate: '2026-12-11',
        endDate: '2026-12-14',
        rateType: 'daily',
        purpose: 'Overlapping prep',
      });
    expect(overlapping.status).toBe(409);

    const nonOverlapping = await request(app)
      .post('/api/rentals')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        equipmentId,
        startDate: '2026-12-15',
        endDate: '2026-12-16',
        rateType: 'daily',
        purpose: 'Second pass',
      });
    expect(nonOverlapping.status).toBe(201);
  });
});
