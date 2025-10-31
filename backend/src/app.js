import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Importar rutas
import authRoutes from './routes/auth.routes.js';
import empadronamientoRoutes from './routes/empadronamiento.routes.js';
import usuarioRoutes from './routes/usuario.routes.js';
import notificacionRoutes from './routes/notificacion.routes.js';
import nomencladorRoutes from './routes/nomenclador.routes.js';
import pacienteRoutes from './routes/paciente.routes.js';
import solicitudSAIDRoutes from './routes/solicitudSAID.routes.js';
import historialRoutes from './routes/historial.routes.js';
import adjuntoRoutes from './routes/adjunto.routes.js';
import tokenPrestacionRoutes from './routes/tokenPrestacion.routes.js';

// Importar middleware
import { errorHandler, notFound } from './middleware/errorHandler.js';

// Cargar variables de entorno
dotenv.config();

const app = express();

// ======================
// MIDDLEWARES GLOBALES
// ======================

// Helmet - Seguridad HTTP headers
app.use(helmet());

// CORS - Permitir tanto 5173 como 5174
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Morgan - Logger HTTP
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting - Prevenir fuerza bruta
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 1000, // límite de 1000 requests por IP (aumentado para desarrollo)
  message: 'Demasiadas solicitudes desde esta IP, por favor intente más tarde.'
});

app.use('/api/', limiter);

// Rate limit más estricto para login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 intentos
  skipSuccessfulRequests: true,
  message: 'Demasiados intentos de login, por favor intente más tarde.'
});

app.use('/api/auth/login', loginLimiter);

// ======================
// RUTAS
// ======================

// Ruta de health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/empadronamiento', empadronamientoRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/notificaciones', notificacionRoutes);
app.use('/api/nomenclador', nomencladorRoutes);
app.use('/api/pacientes', pacienteRoutes);
app.use('/api/solicitudes-said', solicitudSAIDRoutes);
app.use('/api/historial', historialRoutes);
app.use('/api', adjuntoRoutes);
app.use('/api/tokens-prestaciones', tokenPrestacionRoutes);

// ======================
// MANEJO DE ERRORES
// ======================

// Ruta no encontrada
app.use(notFound);

// Error handler global
app.use(errorHandler);

export default app;
