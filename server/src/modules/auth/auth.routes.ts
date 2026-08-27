import { Router } from 'express';
import { AuthController } from './auth.controller';
import { authGuard } from '../../middleware/authGuard';
import { authLimiter, sensitiveLimiter } from '../../middleware/rateLimiter';

const router = Router();

// Rutas públicas con Rate Limiting estricto (ISO 27001 A.8.5)
router.post('/register', authLimiter, AuthController.register);
router.post('/login', authLimiter, AuthController.login);

// Rutas protegidas (Requieren JWT válido en Cookie o Header)
router.post('/logout', authGuard, AuthController.logout);
router.get('/me', authGuard, AuthController.getMe);
router.post('/change-password', authGuard, sensitiveLimiter, AuthController.changePassword);

export default router;
