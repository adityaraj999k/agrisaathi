import dotenv from 'dotenv';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const defaultUploadDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'agrisaathi-uploads')
  : path.resolve(__dirname, '../../uploads');

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agrisaathi',
  useMemoryDb: process.env.USE_MEMORY_DB !== 'false',
  jwtSecret: process.env.JWT_SECRET || 'agrisaathi-dev-secret-change-in-production-32chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000',
  aiServiceTimeoutMs: Number(process.env.AI_SERVICE_TIMEOUT_MS || 5000),
  uploadDir: process.env.UPLOAD_DIR || defaultUploadDir,
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 5),
};
