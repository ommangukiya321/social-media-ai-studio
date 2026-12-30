import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import express from 'express';
import connectDB from './config/database.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { notFoundMiddleware } from './middleware/notFound.middleware.js';
import imageRoutes from './routes/image.routes.js';
import postRoutes from './routes/post.routes.js';
import captionRoutes from './routes/caption.routes.js';
import hashtagRoutes from './routes/hashtag.routes.js';
import ideasRoutes from './routes/ideas.routes.js';
import rewriterRoutes from './routes/rewriter.routes.js';
import authRoutes from './routes/auth.routes.js';
import { requireAuthOrServiceToken } from './middleware/auth.middleware.js';
import {
  apiLimiter,
  authLimiter,
  compressionMiddleware,
  helmetMiddleware,
  timingMiddleware,
} from './middleware/security.middleware.js';
import { logEnvCheck } from './utils/envCheck.js';
import { getMetricsSnapshot } from './utils/metrics.js';

const backendDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(backendDir, '.env') });

const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();
if (process.env.TRUST_PROXY === 'true') app.set('trust proxy', 1);

app.use(helmetMiddleware);
app.use(compressionMiddleware);
app.use(timingMiddleware);
app.use('/api', apiLimiter);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Session-Id', 'X-Service-Token'],
    exposedHeaders: ['X-Session-Id', 'X-Response-Time', 'Server-Timing'],
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '12mb' }));

app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'Create AI backend is running.' });
});

app.use('/api/v1/images', imageRoutes);
app.use('/api/image', imageRoutes);

app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/post-generator', postRoutes);
app.use('/api/post-generator', postRoutes);

app.use('/api/v1/captions', captionRoutes);
app.use('/api/v1/hashtags', hashtagRoutes);
app.use('/api/v1/ideas', ideasRoutes);
app.use('/api/v1/rewriter', rewriterRoutes);

app.use('/api/v1/auth', authLimiter, authRoutes);

app.get('/api/v1/metrics', requireAuthOrServiceToken, (req, res) => {
  res.status(200).json({ success: true, message: 'Metrics retrieved successfully', data: getMetricsSnapshot() });
});

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export async function startServer() {
  logEnvCheck();
  await connectDB();
  return app.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`);
  });
}

const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMainModule) {
  startServer().catch((err) => {
    console.error('Failed to start backend:', err.message);
    process.exit(1);
  });
}

export default app;
