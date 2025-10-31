import pool from './src/config/database.js';

async function insertSampleNotifications() {
  try {
    console.log('📋 Insertando notificaciones de ejemplo...');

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
    console.error('❌ Error al insertar notificaciones:', error.message);
    process.exit(1);
  }
}

insertSampleNotifications();
