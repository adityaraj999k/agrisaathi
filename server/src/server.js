import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { ensureSeedData } from './data/seed.js';

async function bootstrap() {
  await connectDatabase();
  await ensureSeedData();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[server] AgriSaathi API listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
