import express from 'express';
import { authenticate, checkPermission } from '../middleware/auth.js';
import {
  getPrestaciones,
  getPrestacionById,
  createPrestacion,
  updatePrestacion,
  deletePrestacion,
  getEstadisticas,
} from '../controllers/nomencladorController.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener estadísticas
router.get('/estadisticas', checkPermission('nomenclador.view'), getEstadisticas);

// Obtener todas las prestaciones
router.get('/', checkPermission('nomenclador.view'), getPrestaciones);

// Obtener prestación por ID
router.get('/:id', checkPermission('nomenclador.view'), getPrestacionById);

// Crear prestación (solo SUPER_ADMIN)
router.post('/', checkPermission('nomenclador.create'), createPrestacion);

// Actualizar prestación (solo SUPER_ADMIN)
router.put('/:id', checkPermission('nomenclador.edit'), updatePrestacion);

// Eliminar prestación (solo SUPER_ADMIN)
router.delete('/:id', checkPermission('nomenclador.delete'), deletePrestacion);

export default router;
