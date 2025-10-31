import express from 'express';
import {
  crearSolicitud,
  getSolicitudById,
  getSolicitudes,
  getEstadisticas,
  asignarAuditor,
  aprobarSolicitud,
  rechazarSolicitud,
  observarSolicitud,
} from '../controllers/solicitudSAIDController.js';
import { authenticate, checkPermission } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener estadísticas
router.get('/estadisticas', getEstadisticas);

// Listar solicitudes
router.get('/', getSolicitudes);

// Obtener solicitud por ID
router.get('/:id', getSolicitudById);

// Crear nueva solicitud
router.post('/', checkPermission('SAID_CREAR'), crearSolicitud);

// Asignar auditor
router.post('/:id/asignar-auditor', checkPermission('SAID_ASIGNAR'), asignarAuditor);

// Aprobar solicitud
router.post('/:id/aprobar', checkPermission('SAID_APROBAR'), aprobarSolicitud);

// Rechazar solicitud
router.post('/:id/rechazar', checkPermission('SAID_RECHAZAR'), rechazarSolicitud);

// Observar solicitud
router.post('/:id/observar', checkPermission('SAID_OBSERVAR'), observarSolicitud);

export default router;
