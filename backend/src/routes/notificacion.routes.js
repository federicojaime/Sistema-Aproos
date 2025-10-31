import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getNotificaciones,
  getContadorNoLeidas,
  marcarComoLeida,
  marcarTodasComoLeidas,
  eliminarNotificacion,
  crearNotificacion,
} from '../controllers/notificacionController.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener notificaciones del usuario
router.get('/', getNotificaciones);

// Obtener contador de notificaciones no leídas
router.get('/contador', getContadorNoLeidas);

// Marcar notificación como leída
router.put('/:id/leer', marcarComoLeida);

// Marcar todas como leídas
router.put('/leer-todas', marcarTodasComoLeidas);

// Eliminar notificación
router.delete('/:id', eliminarNotificacion);

// Crear notificación (para uso interno/admin)
router.post('/', crearNotificacion);

export default router;
