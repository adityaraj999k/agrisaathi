import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { ensureSeedData } from '../src/data/seed.js';

let app;
let farmerToken;
let buyerToken;

describe('Auth, Role Access Control & Resource Ownership', () => {
  beforeAll(async () => {
    await connectDatabase({ forceMemory: true });
    await ensureSeedData();
    app = createApp();

    const farmerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'farmer@agrisaathi.in', password: 'Demo@1234' });
    farmerToken = farmerLogin.body.token;

    const buyerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'buyer@agrisaathi.in', password: 'Demo@1234' });
    buyerToken = buyerLogin.body.token;
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('rejects unauthenticated access to protected plots endpoint', async () => {
    const res = await request(app).get('/api/plots');
    expect(res.status).toBe(401);
  });

  it('prevents a buyer from accessing farmer-only plot creation', async () => {
    const res = await request(app)
      .post('/api/plots')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        name: 'Unauthorized Plot',
        area: 2,
        unit: 'acres',
        region: 'Punjab',
        soilType: 'loamy',
      });
    expect(res.status).toBe(403);
  });

  it('prevents a second farmer from editing or deleting another farmer plot', async () => {
    const plotRes = await request(app)
      .post('/api/plots')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        name: 'Private Owner Plot',
        area: 3,
        unit: 'acres',
        region: 'Punjab',
        soilType: 'alluvial',
      });
    expect(plotRes.status).toBe(201);
    const plotId = plotRes.body.plot._id;

    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Other Farmer',
      email: 'otherfarmer@example.com',
      password: 'Password@123',
      role: 'farmer',
    });
    const otherToken = reg2.body.token;

    const forbiddenDelete = await request(app)
      .delete(`/api/plots/${plotId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(forbiddenDelete.status).toBe(403);
  });
});
