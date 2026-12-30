import { Router } from 'express';
import {
  generateCaptionsController,
  getCaptionsController,
} from '../controllers/caption.controller.js';
import { requireSession } from '../middleware/auth.middleware.js';
import { generateLimiter, historyCacheMiddleware } from '../middleware/security.middleware.js';
import { streamGenerate } from '../utils/sse.js';
import { captionUploadMiddleware } from '../middleware/upload.middleware.js';

const router = Router();

router.post('/generate', requireSession, generateLimiter, captionUploadMiddleware, generateCaptionsController);
router.post('/generate/stream', requireSession, generateLimiter, captionUploadMiddleware, streamGenerate(generateCaptionsController));
router.get('/', requireSession, historyCacheMiddleware, getCaptionsController);

export default router;
