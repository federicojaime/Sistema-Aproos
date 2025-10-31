import express from 'express';
import {
  getUsuarios,
  getUsuarioById,
  createUsuario,
  updateUsuario,
  deleteUsuario,
  getRoles,
  getAuditores,
  changePassword,
} from '../controllers/usuarioController.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permissions.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener roles disponibles
router.get('/roles', getRoles);

// Obtener auditores activos
router.get('/auditores', requirePermission(['USUARIO_READ']), getAuditores);

// Rutas de usuarios
router.get(
  '/',
  requirePermission(['USUARIO_READ']),
  getUsuarios
);

router.get(
  '/:id',
  requirePermission(['USUARIO_READ']),
  getUsuarioById
);

router.post(
  '/',
  requirePermission(['USUARIO_CREATE']),
  createUsuario
);

router.put(
  '/:id',
  requirePermission(['USUARIO_UPDATE']),
  updateUsuario
);

router.delete(
  '/:id',
  requirePermission(['USUARIO_DELETE']),
  deleteUsuario
);

router.put(
  '/:id/password',
  requirePermission(['USUARIO_UPDATE']),
  changePassword
);

export default router;
