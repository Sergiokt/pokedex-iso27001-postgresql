import { Router } from 'express';
import { SecurityController } from './security.controller';
import { authGuard } from '../../middleware/authGuard';
import { requireRole } from '../../middleware/rbacGuard';

const router = Router();

// Endpoint público para verificación de fortaleza de contraseña en vivo
router.post('/check-password-strength', SecurityController.checkPassword);

// Endpoint público o autenticado para visualización del estado de controles ISO 27001
router.get('/overview', SecurityController.getOverview);

// Endpoints restringidos a roles 'admin' y 'auditor' (ISO 27001 A.5.15)
router.get('/audit-logs', authGuard, requireRole('admin', 'auditor'), SecurityController.getAuditLogs);

export default router;
