import express from 'express';
import {
  getHistorialByDNI,
  getHistorialByID,
  buscarPacientes,
} from '../controllers/historialController.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permissions.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

/**
 * @route   GET /api/historial/buscar
 * @desc    Buscar pacientes por nombre, apellido o DNI
 * @access  Private
 */
router.get('/buscar', buscarPacientes);

/**
 * @route   GET /api/historial/dni/:dni
 * @desc    Obtener historial completo por DNI
 * @access  Private
 */
router.get('/dni/:dni', getHistorialByDNI);

/**
 * @route   GET /api/historial/paciente/:id
 * @desc    Obtener historial completo por ID del paciente
 * @access  Private
 */
router.get('/paciente/:id', getHistorialByID);

export default router;
