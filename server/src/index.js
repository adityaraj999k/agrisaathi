import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { ensureSeedData } from './data/seed.js';

let initPromise = null;

function ensureInitialized() {
  if (!initPromise) {
    initPromise = connectDatabase()
      .then(() => ensureSeedData())
      .catch((err) => {
        initPromise = null;
        throw err;
      });
  }
  return initPromise;
}

const app = createApp({ beforeRoutes: ensureInitialized });

export default app;
