import { Router } from 'express';
import { generatePostController, getPostsController } from '../controllers/post.controller.js';
import { requireSession } from '../middleware/auth.middleware.js';
import { generateLimiter, historyCacheMiddleware } from '../middleware/security.middleware.js';
import { streamGenerate } from '../utils/sse.js';

const router = Router();

router.post('/generate', requireSession, generateLimiter, generatePostController);
router.post('/generate/stream', requireSession, generateLimiter, streamGenerate(generatePostController));

router.post('/', requireSession, generateLimiter, generatePostController);

router.get('/', requireSession, historyCacheMiddleware, getPostsController);

export default router;
