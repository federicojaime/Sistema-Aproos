import app from './app.js';
import { testConnection } from './config/database.js';
import { iniciarProcesamientoAutomatico } from './services/emailNotificationService.js';
import dotenv from 'dotenv';

dotenv.config();


const PORT = process.env.PORT || 3000;

// Iniciar servidor
const startServer = async () => {
  try {
    // Verificar conexión a la base de datos
    const dbConnected = await testConnection();

    if (!dbConnected) {
      console.error('❌ No se pudo conectar a la base de datos. Abortando...');
      process.exit(1);
    }

    // Iniciar el servidor
    app.listen(PORT, () => {
      console.log('');
      console.log('╔═══════════════════════════════════════════════════════╗');
      console.log('║                                                       ║');
      console.log('║   🚀  SISTEMA DE AUDITORÍA APROOS - BACKEND API      ║');
      console.log('║                                                       ║');
      console.log('╚═══════════════════════════════════════════════════════╝');
      console.log('');
      console.log(`🌐  Servidor corriendo en: http://localhost:${PORT}`);
      console.log(`🌍  Entorno: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📊  Health check: http://localhost:${PORT}/health`);
      console.log('');
      console.log('📝  Endpoints disponibles:');
      console.log('   • POST   /api/auth/login');
      console.log('   • POST   /api/auth/refresh');
      console.log('   • POST   /api/auth/logout');
      console.log('   • GET    /api/auth/me');
      console.log('   • GET    /api/empadronamiento');
      console.log('   • POST   /api/empadronamiento');
      console.log('   • GET    /api/empadronamiento/:id');
      console.log('   • PUT    /api/empadronamiento/:id/estado');
      console.log('   • PUT    /api/empadronamiento/:id/aprobar');
      console.log('   • PUT    /api/empadronamiento/:id/rechazar');
      console.log('');
      console.log('🔐  Autenticación: JWT Bearer Token');
      console.log('');

      // Iniciar servicio de notificaciones por email
      try {
        iniciarProcesamientoAutomatico(1); // Procesar cada 1 minuto (SOLO PARA PRUEBAS - en producción usar 5)
        console.log('📧  Servicio de notificaciones por email iniciado (procesando cada 1 minuto)');
      } catch (emailError) {
        console.warn('⚠️  No se pudo iniciar el servicio de notificaciones:', emailError.message);
      }

      console.log('');
      console.log('✅  Servidor listo para recibir peticiones');
      console.log('');
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

// Manejo de errores no capturados
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

// Iniciar
startServer();
