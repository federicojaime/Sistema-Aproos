import pool from './src/config/database.js';

async function fixNotificationsTable() {
  try {
    console.log('📋 Corrigiendo tabla de notificaciones...');

    // Eliminar tabla si existe
    await pool.execute('DROP TABLE IF EXISTS sist_notificaciones');
    console.log('✅ Tabla anterior eliminada');

    // Crear tabla nuevamente
    await pool.execute(`
      CREATE TABLE sist_notificaciones (
        id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
        id_usuario INT NOT NULL,
        titulo VARCHAR(255) NOT NULL,
        mensaje TEXT NOT NULL,
        tipo ENUM('info', 'success', 'warning', 'error') DEFAULT 'info',
        leida TINYINT(1) DEFAULT 0,
        url VARCHAR(500) NULL,
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        fecha_lectura TIMESTAMP NULL,
        INDEX idx_usuario_leida (id_usuario, leida),
        INDEX idx_fecha (fecha_creacion)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabla sist_notificaciones creada exitosamente');

    // Obtener el id del usuario admin
    const [users] = await pool.execute(
      'SELECT id_usuario FROM sist_usuarios WHERE username = ? LIMIT 1',
      ['admin']
    );

    if (users.length === 0) {
      console.error('❌ No se encontró el usuario admin');
      process.exit(1);
    }

    const userId = users[0].id_usuario;
    console.log(`✅ Usuario encontrado: ID ${userId}`);

    // Insertar notificaciones de ejemplo
    const notificaciones = [
      {
        titulo: 'Bienvenido al Sistema APROOS',
        mensaje: 'Has iniciado sesión exitosamente en el sistema de gestión de auditorías.',
        tipo: 'success',
        url: '/dashboard',
        leida: 1
      },
      {
        titulo: 'Nuevo empadronamiento pendiente',
        mensaje: 'Se ha recibido un nuevo formulario de empadronamiento que requiere revisión.',
        tipo: 'info',
        url: '/empadronamiento',
        leida: 0
      },
      {
        titulo: 'Auditoría programada',
        mensaje: 'Tienes una auditoría programada para el día de mañana a las 10:00 AM.',
        tipo: 'warning',
        url: null,
        leida: 0
      },
      {
        titulo: 'Actualización del sistema',
        mensaje: 'El sistema se actualizará esta noche a las 2:00 AM. Duración estimada: 15 minutos.',
        tipo: 'info',
        url: null,
        leida: 0
      },
      {
        titulo: 'Perfil actualizado',
        mensaje: 'Tu perfil ha sido actualizado correctamente.',
        tipo: 'success',
        url: '/perfil',
        leida: 0
      }
    ];

    for (const notif of notificaciones) {
      await pool.execute(
        `INSERT INTO sist_notificaciones (id_usuario, titulo, mensaje, tipo, url, leida)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, notif.titulo, notif.mensaje, notif.tipo, notif.url, notif.leida]
      );
    }

    console.log(`✅ ${notificaciones.length} notificaciones insertadas exitosamente`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixNotificationsTable();
