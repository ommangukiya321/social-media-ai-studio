import { Router } from 'express';
import {
  generateRewritesController,
  getRewritesController,
} from '../controllers/rewriter.controller.js';
import { requireSession } from '../middleware/auth.middleware.js';
import { generateLimiter, historyCacheMiddleware } from '../middleware/security.middleware.js';
import { streamGenerate } from '../utils/sse.js';

const router = Router();

router.post('/generate', requireSession, generateLimiter, generateRewritesController);
router.post('/generate/stream', requireSession, generateLimiter, streamGenerate(generateRewritesController));
router.get('/', requireSession, historyCacheMiddleware, getRewritesController);

export default router;
