import express from 'express';
import {
  getAll,
  getById,
  create,
  updateEstado,
  asignarAuditor,
  aprobar,
  rechazar,
  observar,
  getEstadisticas
} from '../controllers/empadronamientoController.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permissions.js';
import {
  validateCreateEmpadronamiento,
  validateUpdateEstado,
  validateId
} from '../middleware/validator.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

/**
 * @route   GET /api/empadronamiento
 * @desc    Obtener todas las solicitudes (con filtros)
 * @access  Private (SOLICITUD_READ o SOLICITUD_READ_ALL)
 */
router.get(
  '/',
  requirePermission(['SOLICITUD_READ', 'SOLICITUD_READ_ALL', 'SOLICITUD_READ_OWN']),
  getAll
);

/**
 * @route   GET /api/empadronamiento/estadisticas
 * @desc    Obtener estadísticas de solicitudes
 * @access  Private
 */
router.get(
  '/estadisticas',
  requirePermission(['SOLICITUD_READ', 'SOLICITUD_READ_ALL']),
  getEstadisticas
);

/**
 * @route   GET /api/empadronamiento/:id
 * @desc    Obtener una solicitud por ID
 * @access  Private (SOLICITUD_READ)
 */
router.get(
  '/:id',
  validateId,
  requirePermission(['SOLICITUD_READ', 'SOLICITUD_READ_ALL', 'SOLICITUD_READ_OWN']),
  getById
);

/**
 * @route   POST /api/empadronamiento
 * @desc    Crear nueva solicitud
 * @access  Private (SOLICITUD_CREATE)
 */
router.post(
  '/',
  validateCreateEmpadronamiento,
  requirePermission('SOLICITUD_CREATE'),
  create
);

/**
 * @route   PUT /api/empadronamiento/:id/estado
 * @desc    Actualizar estado de solicitud
 * @access  Private (SOLICITUD_UPDATE)
 */
router.put(
  '/:id/estado',
  validateUpdateEstado,
  requirePermission('SOLICITUD_UPDATE'),
  updateEstado
);

/**
 * @route   PUT /api/empadronamiento/:id/asignar-auditor
 * @desc    Asignar auditor a solicitud
 * @access  Private (AUDITORIA_ASIGNAR)
 */
router.put(
  '/:id/asignar-auditor',
  validateId,
  requirePermission('AUDITORIA_ASIGNAR'),
  asignarAuditor
);

/**
 * @route   PUT /api/empadronamiento/:id/aprobar
 * @desc    Aprobar solicitud
 * @access  Private (AUDITORIA_APROBAR)
 */
router.put(
  '/:id/aprobar',
  validateId,
  requirePermission('AUDITORIA_APROBAR'),
  aprobar
);

/**
 * @route   PUT /api/empadronamiento/:id/rechazar
 * @desc    Rechazar solicitud
 * @access  Private (AUDITORIA_RECHAZAR)
 */
router.put(
  '/:id/rechazar',
  validateId,
  requirePermission('AUDITORIA_RECHAZAR'),
  rechazar
);

/**
 * @route   PUT /api/empadronamiento/:id/observar
 * @desc    Observar solicitud (requiere correcciones)
 * @access  Private (AUDITORIA_OBSERVAR)
 */
router.put(
  '/:id/observar',
  validateId,
  requirePermission('AUDITORIA_OBSERVAR'),
  observar
);

export default router;
