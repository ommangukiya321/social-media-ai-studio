import { Router } from 'express';
import {
  generateHashtagsController,
  getHashtagsController,
} from '../controllers/hashtag.controller.js';
import { requireSession } from '../middleware/auth.middleware.js';
import { generateLimiter, historyCacheMiddleware } from '../middleware/security.middleware.js';
import { streamGenerate } from '../utils/sse.js';

const router = Router();

router.post('/generate', requireSession, generateLimiter, generateHashtagsController);
router.post('/generate/stream', requireSession, generateLimiter, streamGenerate(generateHashtagsController));
router.get('/', requireSession, historyCacheMiddleware, getHashtagsController);

export default router;
