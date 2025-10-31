import express from 'express';
import * as tokenPrestacionController from '../controllers/tokenPrestacionController.js';
import { authenticate, checkRole } from '../middleware/auth.js';
import { canAccessProvider } from '../middleware/permissions.js';

const router = express.Router();

/**
 * Rutas para gestión de tokens de prestaciones
 * Base: /api/tokens-prestaciones
 */

// Obtener prestaciones aprobadas disponibles para generar token
// Puede ser usado por pacientes sin autenticación (con DNI en query)
router.get('/mis-prestaciones', tokenPrestacionController.getMisPrestaciones);

// Generar nuevo token para una prestación
router.post('/generar', tokenPrestacionController.generarToken);

// Generar token desde página pública (SIN AUTENTICACIÓN)
router.post('/generar-publico', tokenPrestacionController.generarTokenPublico);

// Validar token (SOLO PARA PROVEEDORES)
router.post('/validar', authenticate, checkRole('PROVEEDOR'), canAccessProvider, tokenPrestacionController.validarToken);

// Obtener historial de tokens de una prestación
router.get('/historial/:id_solicitud_prestacion', authenticate, tokenPrestacionController.getHistorialTokens);

// Cancelar un token activo
router.delete('/:id_token', authenticate, tokenPrestacionController.cancelarToken);

export default router;
