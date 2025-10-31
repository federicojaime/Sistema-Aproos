import express from 'express';
import { authenticate } from '../middleware/auth.js';
import upload from '../config/multer.js';
import {
  subirAdjuntos,
  getAdjuntos,
  descargarAdjunto,
  eliminarAdjunto,
} from '../controllers/adjuntoController.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

/**
 * @route   POST /api/solicitudes-said/:id/adjuntos
 * @desc    Subir adjunto para una solicitud
 * @access  Private
 */
router.post(
  '/solicitudes-said/:id/adjuntos',
  upload.single('archivo'),
  subirAdjuntos
);

/**
 * @route   GET /api/solicitudes-said/:id/adjuntos
 * @desc    Obtener adjuntos de una solicitud
 * @access  Private
 */
router.get('/solicitudes-said/:id/adjuntos', getAdjuntos);

/**
 * @route   GET /api/solicitudes-adjuntos/:id/download
 * @desc    Descargar un adjunto
 * @access  Private
 */
router.get('/solicitudes-adjuntos/:id/download', descargarAdjunto);

/**
 * @route   DELETE /api/solicitudes-adjuntos/:id
 * @desc    Eliminar un adjunto
 * @access  Private
 */
router.delete('/solicitudes-adjuntos/:id', eliminarAdjunto);

export default router;
