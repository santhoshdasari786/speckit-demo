import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getPostBySlugHandler } from './api/posts/getPostBySlugHandler.js';
import { listPostsHandler } from './api/posts/listPostsHandler.js';
import { updatePostStateHandler } from './api/posts/updatePostStateHandler.js';
import { authGuard } from './security/authGuard.js';
import { triggerSyncHandler } from './api/sync/triggerSyncHandler.js';
import {
  getHealthHandler,
  getReadinessHandler,
  getLivenessHandler,
} from './api/health/getHealthHandler.js';

export const createApp = (): express.Express => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', getHealthHandler);
  app.get('/api/ready', getReadinessHandler);
  app.get('/api/live', getLivenessHandler);

  app.get('/api/posts', listPostsHandler);
  app.get('/api/posts/:slug', getPostBySlugHandler);

  // Manager-only endpoints
  app.patch('/api/posts/:slug/state', authGuard(), updatePostStateHandler);
  app.post('/api/sync', authGuard(), triggerSyncHandler);

  return app;
};
