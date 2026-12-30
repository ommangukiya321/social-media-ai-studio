import { Router } from 'express';
import {
  generateIdeasController,
  getIdeasController,
} from '../controllers/ideas.controller.js';
import { requireSession } from '../middleware/auth.middleware.js';
import { generateLimiter, historyCacheMiddleware } from '../middleware/security.middleware.js';
import { streamGenerate } from '../utils/sse.js';

const router = Router();

router.post('/generate', requireSession, generateLimiter, generateIdeasController);
router.post('/generate/stream', requireSession, generateLimiter, streamGenerate(generateIdeasController));
router.get('/', requireSession, historyCacheMiddleware, getIdeasController);

export default router;
