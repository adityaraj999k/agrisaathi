import mongoose from 'mongoose';
import { env } from './env.js';
import { clearLocalStore, setLocalStoreMode } from './localStore.js';

/**
 * Connects Mongoose to MongoDB when MONGODB_URI is reachable.
 * Automatically activates the zero-dependency local Mongo-compatible store
 * when no MongoDB daemon is running locally (fast dev & test execution).
 */
export async function connectDatabase({ forceMemory = false } = {}) {
  if (forceMemory || process.env.NODE_ENV === 'test') {
    clearLocalStore();
    setLocalStoreMode(true);
    return { mode: 'local-memory' };
  }

  if (mongoose.connection.readyState === 1) {
    setLocalStoreMode(false);
    return { mode: 'mongodb' };
  }

  if (env.mongodbUri) {
    try {
      await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 800 });
      setLocalStoreMode(false);
      console.log(`[db] Connected to MongoDB: ${env.mongodbUri}`);
      return { mode: 'mongodb' };
    } catch (err) {
      if (!env.useMemoryDb) {
        throw err;
      }
      console.warn(`[db] MongoDB daemon not reachable (${err.message}). Using local persistent store (.local-db/).`);
    }
  }

  setLocalStoreMode(true);
  return { mode: 'local-persistent' };
}

export async function disconnectDatabase() {
  clearLocalStore();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
