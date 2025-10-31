import express from 'express';
import {
  buscarPorDNI,
  buscarPacientes,
  crearPaciente,
  actualizarPaciente,
} from '../controllers/pacienteController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Buscar paciente por DNI
router.get('/dni/:dni', buscarPorDNI);

// Buscar pacientes
router.get('/search', buscarPacientes);

// Crear paciente
router.post('/', crearPaciente);

// Actualizar paciente
router.put('/:id', actualizarPaciente);

export default router;
