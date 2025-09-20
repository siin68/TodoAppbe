import express from 'express';
import { AuthController } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Public routes (không cần authentication)
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// Protected routes (cần authentication)
router.get('/me', authenticateToken, AuthController.getMe);
router.post('/change-password', authenticateToken, AuthController.changePassword);

export { router as authRoutes };
