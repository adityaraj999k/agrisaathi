import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import plotRoutes from './routes/plotRoutes.js';
import cropRoutes from './routes/cropRoutes.js';
import planRoutes from './routes/planRoutes.js';
import soilRoutes from './routes/soilRoutes.js';
import diseaseRoutes from './routes/diseaseRoutes.js';
import marketplaceRoutes from './routes/marketplaceRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import equipmentRoutes from './routes/equipmentRoutes.js';
import rentalRoutes from './routes/rentalRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_DIST_DIR = path.resolve(__dirname, '../../client/dist');

export function createApp({ beforeRoutes } = {}) {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );
  app.use(
    cors({
      origin: env.clientUrl === '*' ? true : [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use('/api', apiLimiter);

  if (beforeRoutes) {
    app.use('/api', async (_req, _res, next) => {
      try {
        await beforeRoutes();
        next();
      } catch (err) {
        next(err);
      }
    });
  }

  // Serve uploaded leaf/listing/equipment photos safely under /api/uploads (and /uploads for local compatibility)
  app.use('/api/uploads', express.static(env.uploadDir));
  app.use('/uploads', express.static(env.uploadDir));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'agrisaathi-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/plots', plotRoutes);
  app.use('/api/crops', cropRoutes);
  app.use('/api/plans', planRoutes);
  app.use('/api/soil', soilRoutes);
  app.use('/api/disease', diseaseRoutes);
  app.use('/api/listings', marketplaceRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/equipment', equipmentRoutes);
  app.use('/api/rentals', rentalRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/admin', adminRoutes);

  app.use('/api', notFoundHandler);

  // Serve built frontend bundle when available so http://localhost:5000 also loads the app
  if (fs.existsSync(path.join(CLIENT_DIST_DIR, 'index.html'))) {
    app.use(express.static(CLIENT_DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(CLIENT_DIST_DIR, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.json({
        name: 'AgriSaathi API',
        status: 'ok',
        frontendDevUrl: env.clientUrl,
        healthEndpoint: '/api/health',
      });
    });
    app.use(notFoundHandler);
  }

  app.use(errorHandler);

  return app;
}
