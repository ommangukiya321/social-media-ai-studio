import { Router } from 'express';
import { generateImageController, getImagesController } from '../controllers/image.controller.js';
import { requireSession } from '../middleware/auth.middleware.js';
import { generateLimiter, historyCacheMiddleware } from '../middleware/security.middleware.js';
import { streamGenerate } from '../utils/sse.js';

const router = Router();

router.post('/generate', requireSession, generateLimiter, generateImageController);
router.post('/generate/stream', requireSession, generateLimiter, streamGenerate(generateImageController));

router.get('/', requireSession, historyCacheMiddleware, getImagesController);

export default router;
    