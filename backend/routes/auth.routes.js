import { Router } from 'express';
import {
  forgotPassword,
  getMe,
  getMySessions,
  recordPageVisit,
  resendOtp,
  resetPassword,
  signin,
  signout,
  signup,
  verifySignupOtp,
} from '../controllers/auth.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/session/visit', optionalAuth, recordPageVisit);

router.post('/signup', signup);
router.post('/verify-otp', verifySignupOtp);
router.post('/resend-otp', resendOtp);
router.post('/signin', signin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/signout', optionalAuth, signout);

router.get('/me', requireAuth, getMe);
router.get('/sessions', requireAuth, getMySessions);

export default router;
