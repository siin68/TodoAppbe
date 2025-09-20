import express from 'express';
import { UserController } from '../controllers/userController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Tất cả user routes đều cần authentication
router.get('/', authenticateToken, UserController.getAllUsers);
router.get('/count', authenticateToken, UserController.getUserCount);
router.get('/:id', authenticateToken, UserController.getUserById);
router.put('/profile', authenticateToken, UserController.updateProfile);
router.delete('/account', authenticateToken, UserController.deleteAccount);

export { router as userRoutes };
