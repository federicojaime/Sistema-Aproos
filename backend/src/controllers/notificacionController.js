/**
 * Controller para gestión de notificaciones
 */

/**
 * Obtener notificaciones del usuario autenticado
 */
export const getNotificaciones = async (req, res) => {
  try {
    const { leida, tipo, limit = 50 } = req.query;
    const userId = req.user.id_usuario || req.user.id;

    console.log('🔍 GET Notificaciones - userId:', userId);
    console.log('🔍 req.user completo:', req.user);

    const { query: dbQuery } = await import('../config/database.js');

    let query = `
      SELECT
        id_notificacion,
        titulo,
        mensaje,
        tipo,
        leida,
        url,
        fecha_creacion,
        fecha_lectura
      FROM sist_notificaciones
      WHERE id_usuario = ?
    `;

    const params = [userId];

    // Filtro por leída/no leída
    if (leida !== undefined) {
      query += ` AND leida = ?`;
      params.push(leida === 'true' ? 1 : 0);
    }

    // Filtro por tipo
    if (tipo) {
      query += ` AND tipo = ?`;
      params.push(tipo);
    }

    query += ` ORDER BY fecha_creacion DESC LIMIT ?`;
    params.push(parseInt(limit));

    const notificaciones = await dbQuery(query, params);

    res.json({
      success: true,
      data: notificaciones,
    });
  } catch (error) {
    console.error('Error al obtener notificaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener notificaciones',
      error: error.message,
    });
  }
};

/**
 * Obtener contador de notificaciones no leídas
 */
export const getContadorNoLeidas = async (req, res) => {
  try {
    const userId = req.user.id_usuario || req.user.id;

    const { query: dbQuery } = await import('../config/database.js');

    const result = await dbQuery(
      `SELECT COUNT(*) as count
       FROM sist_notificaciones
       WHERE id_usuario = ? AND leida = 0`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        count: result[0].count,
      },
    });
  } catch (error) {
    console.error('Error al obtener contador de notificaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener contador',
      error: error.message,
    });
  }
};

/**
 * Marcar notificación como leída
 */
export const marcarComoLeida = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id_usuario || req.user.id;

    const { query: dbQuery } = await import('../config/database.js');

    // Verificar que la notificación pertenece al usuario
    const notificacion = await dbQuery(
      'SELECT id_notificacion FROM sist_notificaciones WHERE id_notificacion = ? AND id_usuario = ?',
      [id, userId]
    );

    if (notificacion.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notificación no encontrada',
      });
    }

    // Marcar como leída
    await dbQuery(
      `UPDATE sist_notificaciones
       SET leida = 1, fecha_lectura = NOW()
       WHERE id_notificacion = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Notificación marcada como leída',
    });
  } catch (error) {
    console.error('Error al marcar notificación como leída:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar notificación',
      error: error.message,
    });
  }
};

/**
 * Marcar todas las notificaciones como leídas
 */
export const marcarTodasComoLeidas = async (req, res) => {
  try {
    const userId = req.user.id_usuario || req.user.id;

    const { query: dbQuery } = await import('../config/database.js');

    await dbQuery(
      `UPDATE sist_notificaciones
       SET leida = 1, fecha_lectura = NOW()
       WHERE id_usuario = ? AND leida = 0`,
      [userId]
    );

    res.json({
      success: true,
      message: 'Todas las notificaciones marcadas como leídas',
    });
  } catch (error) {
    console.error('Error al marcar todas las notificaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar notificaciones',
      error: error.message,
    });
  }
};

/**
 * Eliminar notificación
 */
export const eliminarNotificacion = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id_usuario || req.user.id;

    const { query: dbQuery } = await import('../config/database.js');

    // Verificar que la notificación pertenece al usuario
    const notificacion = await dbQuery(
      'SELECT id_notificacion FROM sist_notificaciones WHERE id_notificacion = ? AND id_usuario = ?',
      [id, userId]
    );

    if (notificacion.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notificación no encontrada',
      });
    }

    // Eliminar
    await dbQuery(
      'DELETE FROM sist_notificaciones WHERE id_notificacion = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Notificación eliminada',
    });
  } catch (error) {
    console.error('Error al eliminar notificación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar notificación',
      error: error.message,
    });
  }
};

/**
 * Crear notificación (para uso interno del sistema)
 */
export const crearNotificacion = async (req, res) => {
  try {
    const { id_usuario, titulo, mensaje, tipo = 'info', url = null } = req.body;

    if (!id_usuario || !titulo || !mensaje) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos requeridos',
      });
    }

    const { query: dbQuery } = await import('../config/database.js');

    const result = await dbQuery(
      `INSERT INTO sist_notificaciones (id_usuario, titulo, mensaje, tipo, url)
       VALUES (?, ?, ?, ?, ?)`,
      [id_usuario, titulo, mensaje, tipo, url]
    );

    res.status(201).json({
      success: true,
      message: 'Notificación creada',
      data: {
        id_notificacion: result.insertId,
      },
    });
  } catch (error) {
    console.error('Error al crear notificación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear notificación',
      error: error.message,
    });
  }
};
