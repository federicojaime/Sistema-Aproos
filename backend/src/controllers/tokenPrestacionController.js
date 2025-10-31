import db from '../config/database.js';
import crypto from 'crypto';

/**
 * Genera un código alfanumérico aleatorio para el token
 */
const generarCodigoToken = (longitud = 6) => {
  const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Sin caracteres confusos (0, O, I, 1)
  let codigo = '';
  for (let i = 0; i < longitud; i++) {
    codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  return codigo;
};

/**
 * Obtener prestaciones aprobadas de un paciente
 * GET /api/tokens-prestaciones/mis-prestaciones
 */
export const getMisPrestaciones = async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { dni_afiliado } = req.query; // DNI del paciente desde query params o token

    if (!dni_afiliado) {
      return res.status(400).json({
        success: false,
        message: 'Se require el DNI del afiliado'
      });
    }

    const query = `
      SELECT
        sp.id_solicitud_prestacion,
        sp.id_solicitud,
        sp.codigo_prestacion,
        sp.descripcion_prestacion,
        sp.cantidad_autorizada,
        sp.cantidad_consumida,
        sp.fecha_primer_consumo,
        sp.fecha_ultimo_consumo,
        sp.codigo_autorizado,

        -- Información de la solicitud
        ss.numero_solicitud,
        ss.dni_afiliado,
        ss.apellido_afiliado,
        ss.nombre_afiliado,
        ss.email as email_afiliado,

        -- Prestador
        CASE
          WHEN sp.tipo_prestador = 'DII' THEN dii.razon_social
          WHEN sp.tipo_prestador = 'DIS' THEN dis.razon_social
          WHEN sp.tipo_prestador = 'TRD' THEN trd.razon_social
        END as nombre_prestador,

        -- Cantidades disponibles
        (sp.cantidad_autorizada - COALESCE(sp.cantidad_consumida, 0)) as cantidad_disponible,

        -- Tokens activos
        (SELECT COUNT(*)
         FROM sist_tokens_prestaciones
         WHERE id_solicitud_prestacion = sp.id_solicitud_prestacion
         AND estado = 'ACTIVO'
         AND fecha_expiracion > NOW()) as tokens_activos

      FROM sist_solicitudes_prestaciones sp
      INNER JOIN sist_solicitudes_said ss ON sp.id_solicitud = ss.id_solicitud
      LEFT JOIN sist_solicitudes_prestadores_dii dii ON sp.id_prestador_referencia = dii.id_prestador_dii AND sp.tipo_prestador = 'DII'
      LEFT JOIN sist_solicitudes_prestadores_dis dis ON sp.id_prestador_referencia = dis.id_prestador_dis AND sp.tipo_prestador = 'DIS'
      LEFT JOIN sist_solicitudes_prestadores_trd trd ON sp.id_prestador_referencia = trd.id_prestador_trd AND sp.tipo_prestador = 'TRD'
      WHERE sp.estado_autorizacion = 'APROBADA'
        AND ss.dni_afiliado = ?
        AND (sp.cantidad_autorizada - COALESCE(sp.cantidad_consumida, 0)) > 0
      ORDER BY sp.id_solicitud_prestacion DESC
    `;

    const [prestaciones] = await connection.query(query, [dni_afiliado]);

    res.json({
      success: true,
      data: prestaciones
    });

  } catch (error) {
    console.error('Error al obtener prestaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener prestaciones',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

/**
 * Generar token para una prestación
 * POST /api/tokens-prestaciones/generar
 */
export const generarToken = async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { id_solicitud_prestacion, dni_afiliado, minutos_validez = 30 } = req.body;
    const ip = req.ip || req.connection.remoteAddress;

    // Validar que la prestación existe y está aprobada
    const [prestaciones] = await connection.query(`
      SELECT sp.*, ss.dni_afiliado, ss.nombre_afiliado, ss.apellido_afiliado, ss.email
      FROM sist_solicitudes_prestaciones sp
      INNER JOIN sist_solicitudes_said ss ON sp.id_solicitud = ss.id_solicitud
      WHERE sp.id_solicitud_prestacion = ?
        AND sp.estado_autorizacion = 'APROBADA'
        AND (sp.cantidad_autorizada - COALESCE(sp.cantidad_consumida, 0)) > 0
    `, [id_solicitud_prestacion]);

    if (prestaciones.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Prestación no encontrada, no aprobada o sin cantidad disponible'
      });
    }

    const prestacion = prestaciones[0];

    // Verificar que no haya tokens activos sin usar
    const [tokensActivos] = await connection.query(`
      SELECT COUNT(*) as count
      FROM sist_tokens_prestaciones
      WHERE id_solicitud_prestacion = ?
        AND estado = 'ACTIVO'
        AND usado = FALSE
        AND fecha_expiracion > NOW()
    `, [id_solicitud_prestacion]);

    if (tokensActivos[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe un token activo para esta prestación. Espere a que expire o sea usado.'
      });
    }

    // Generar código único de token
    let codigoToken;
    let intentos = 0;
    let tokenUnico = false;

    while (!tokenUnico && intentos < 10) {
      codigoToken = generarCodigoToken(6);
      const [existente] = await connection.query(
        'SELECT id_token FROM sist_tokens_prestaciones WHERE token = ?',
        [codigoToken]
      );
      tokenUnico = existente.length === 0;
      intentos++;
    }

    if (!tokenUnico) {
      return res.status(500).json({
        success: false,
        message: 'Error al generar token único. Intente nuevamente.'
      });
    }

    // Calcular fecha de expiración
    const fechaExpiracion = new Date();
    fechaExpiracion.setMinutes(fechaExpiracion.getMinutes() + minutos_validez);

    // Insertar token en la base de datos
    const [result] = await connection.query(`
      INSERT INTO sist_tokens_prestaciones (
        token,
        id_solicitud_prestacion,
        dni_afiliado,
        fecha_expiracion,
        minutos_validez,
        estado,
        ip_generacion
      ) VALUES (?, ?, ?, ?, ?, 'ACTIVO', ?)
    `, [
      codigoToken,
      id_solicitud_prestacion,
      dni_afiliado,
      fechaExpiracion,
      minutos_validez,
      ip
    ]);

    // Registrar notificación (para enviar email después)
    await connection.query(`
      INSERT INTO sist_notificaciones_prestaciones (
        id_solicitud_prestacion,
        tipo_notificacion,
        destinatario_tipo,
        email_destinatario,
        asunto,
        mensaje
      ) VALUES (?, 'TOKEN_GENERADO', 'PACIENTE', ?, ?, ?)
    `, [
      id_solicitud_prestacion,
      prestacion.email,
      'Token generado para prestación',
      `Su token para la prestación ${prestacion.descripcion_prestacion} es: ${codigoToken}. Válido hasta ${fechaExpiracion.toLocaleString()}`
    ]);

    res.status(201).json({
      success: true,
      message: 'Token generado exitosamente',
      data: {
        id_token: result.insertId,
        token: codigoToken,
        fecha_expiracion: fechaExpiracion,
        minutos_validez,
        prestacion: {
          codigo: prestacion.codigo_prestacion,
          descripcion: prestacion.descripcion_prestacion,
          cantidad_disponible: prestacion.cantidad_autorizada - (prestacion.cantidad_consumida || 0)
        }
      }
    });

  } catch (error) {
    console.error('Error al generar token:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar token',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

/**
 * Validar token (usado por el proveedor)
 * POST /api/tokens-prestaciones/validar
 */
export const validarToken = async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const { token, observaciones } = req.body;
    const id_usuario = req.user.id_usuario; // Del middleware de autenticación
    const id_proveedor = req.user.id_proveedor; // ID del proveedor del usuario autenticado (viene del middleware permissions)
    const ip = req.ip || req.connection.remoteAddress;

    // DEBUG: Ver qué tiene req.user
    console.log('🔍 DEBUG req.user completo:', JSON.stringify(req.user, null, 2));
    console.log('🔍 id_proveedor extraído:', id_proveedor, typeof id_proveedor);

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'El código del token es requerido'
      });
    }

    if (!id_proveedor) {
      return res.status(403).json({
        success: false,
        message: 'Usuario no tiene un prestador asociado'
      });
    }

    // Buscar el token CON información del prestador
    const [tokens] = await connection.query(`
      SELECT
        t.*,
        sp.codigo_prestacion,
        sp.descripcion_prestacion,
        sp.cantidad_autorizada,
        sp.cantidad_consumida,
        sp.tipo_prestador,
        sp.id_prestador_referencia,
        ss.numero_solicitud,
        ss.dni_afiliado,
        ss.nombre_afiliado,
        ss.apellido_afiliado
      FROM sist_tokens_prestaciones t
      INNER JOIN sist_solicitudes_prestaciones sp ON t.id_solicitud_prestacion = sp.id_solicitud_prestacion
      INNER JOIN sist_solicitudes_said ss ON sp.id_solicitud = ss.id_solicitud
      WHERE t.token = ?
    `, [token.toUpperCase()]);

    if (tokens.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Token no encontrado'
      });
    }

    const tokenData = tokens[0];

    // DEBUG: Imprimir valores para verificar
    console.log('🔍 DEBUG VALIDACIÓN:');
    console.log('  - id_proveedor del usuario:', id_proveedor, typeof id_proveedor);
    console.log('  - id_prestador_referencia del token:', tokenData.id_prestador_referencia, typeof tokenData.id_prestador_referencia);
    console.log('  - tipo_prestador:', tokenData.tipo_prestador);

    // VALIDAR QUE EL PRESTADOR SEA EL ASIGNADO A LA PRESTACIÓN
    if (tokenData.id_prestador_referencia !== id_proveedor) {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message: 'No tiene autorización para validar este token. El token pertenece a otro prestador.'
      });
    }

    // Validar estado del token
    if (tokenData.usado) {
      return res.status(400).json({
        success: false,
        message: 'Este token ya fue utilizado',
        fecha_uso: tokenData.fecha_uso
      });
    }

    if (new Date(tokenData.fecha_expiracion) < new Date()) {
      // Marcar como expirado
      await connection.query(
        'UPDATE sist_tokens_prestaciones SET estado = "EXPIRADO" WHERE id_token = ?',
        [tokenData.id_token]
      );

      await connection.commit();

      return res.status(400).json({
        success: false,
        message: 'El token ha expirado',
        fecha_expiracion: tokenData.fecha_expiracion
      });
    }

    if (tokenData.estado !== 'ACTIVO') {
      return res.status(400).json({
        success: false,
        message: `El token está en estado: ${tokenData.estado}`
      });
    }

    // Verificar que haya cantidad disponible
    const cantidadDisponible = tokenData.cantidad_autorizada - (tokenData.cantidad_consumida || 0);
    if (cantidadDisponible <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay prestaciones disponibles para consumir'
      });
    }

    // Marcar token como usado
    await connection.query(`
      UPDATE sist_tokens_prestaciones
      SET usado = TRUE,
          estado = 'USADO',
          fecha_uso = NOW(),
          id_proveedor_valido = ?,
          id_usuario_valido = ?,
          ip_validacion = ?,
          observaciones = ?
      WHERE id_token = ?
    `, [id_proveedor, id_usuario, ip, observaciones, tokenData.id_token]);

    // Incrementar cantidad consumida en la prestación
    const nuevaCantidadConsumida = (tokenData.cantidad_consumida || 0) + 1;
    const esPrimerConsumo = !tokenData.cantidad_consumida || tokenData.cantidad_consumida === 0;

    await connection.query(`
      UPDATE sist_solicitudes_prestaciones
      SET cantidad_consumida = ?,
          fecha_ultimo_consumo = NOW()
          ${esPrimerConsumo ? ', fecha_primer_consumo = NOW()' : ''}
      WHERE id_solicitud_prestacion = ?
    `, [nuevaCantidadConsumida, tokenData.id_solicitud_prestacion]);

    // Registrar en historial de consumo
    await connection.query(`
      INSERT INTO sist_historial_consumo_prestaciones (
        id_solicitud_prestacion,
        id_token,
        fecha_consumo,
        cantidad_consumida,
        id_proveedor,
        id_usuario_registro,
        dni_afiliado,
        observaciones
      ) VALUES (?, ?, NOW(), 1, ?, ?, ?, ?)
    `, [
      tokenData.id_solicitud_prestacion,
      tokenData.id_token,
      id_proveedor,
      id_usuario,
      tokenData.dni_afiliado,
      observaciones
    ]);

    await connection.commit();

    res.json({
      success: true,
      message: 'Token validado exitosamente. Prestación consumida.',
      data: {
        token: tokenData.token,
        prestacion: {
          codigo: tokenData.codigo_prestacion,
          descripcion: tokenData.descripcion_prestacion,
          cantidad_consumida: nuevaCantidadConsumida,
          cantidad_autorizada: tokenData.cantidad_autorizada,
          cantidad_restante: tokenData.cantidad_autorizada - nuevaCantidadConsumida
        },
        paciente: {
          dni: tokenData.dni_afiliado,
          nombre: `${tokenData.nombre_afiliado} ${tokenData.apellido_afiliado}`
        },
        fecha_consumo: new Date()
      }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Error al validar token:', error);
    res.status(500).json({
      success: false,
      message: 'Error al validar token',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

/**
 * Obtener historial de tokens de una prestación
 * GET /api/tokens-prestaciones/historial/:id_solicitud_prestacion
 */
export const getHistorialTokens = async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { id_solicitud_prestacion } = req.params;

    const [tokens] = await connection.query(`
      SELECT
        t.*,
        u.username as validado_por,
        CASE
          WHEN t.estado = 'ACTIVO' AND t.fecha_expiracion < NOW() THEN 'EXPIRADO'
          ELSE t.estado
        END as estado_actual
      FROM sist_tokens_prestaciones t
      LEFT JOIN sist_usuarios u ON t.id_usuario_valido = u.id_usuario
      WHERE t.id_solicitud_prestacion = ?
      ORDER BY t.fecha_generacion DESC
    `, [id_solicitud_prestacion]);

    res.json({
      success: true,
      data: tokens
    });

  } catch (error) {
    console.error('Error al obtener historial:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener historial de tokens',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

/**
 * Cancelar un token activo
 * DELETE /api/tokens-prestaciones/:id_token
 */
export const cancelarToken = async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { id_token } = req.params;

    // Verificar que el token existe y está activo
    const [tokens] = await connection.query(
      'SELECT * FROM sist_tokens_prestaciones WHERE id_token = ? AND estado = "ACTIVO" AND usado = FALSE',
      [id_token]
    );

    if (tokens.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Token no encontrado o no está activo'
      });
    }

    // Marcar como cancelado
    await connection.query(
      'UPDATE sist_tokens_prestaciones SET estado = "CANCELADO" WHERE id_token = ?',
      [id_token]
    );

    res.json({
      success: true,
      message: 'Token cancelado exitosamente'
    });

  } catch (error) {
    console.error('Error al cancelar token:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cancelar token',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

/**
 * Generar token desde página pública (sin autenticación)
 * POST /api/tokens-prestaciones/generar-publico
 * Body: { codigo_prestacion: "hash_encriptado", dni_paciente: "12345678" }
 */
export const generarTokenPublico = async (req, res) => {
  const connection = await db.getConnection();

  try {
    const { codigo_prestacion, dni_paciente } = req.body;

    if (!codigo_prestacion || !dni_paciente) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere código de prestación y DNI del paciente'
      });
    }

    // Decodificar el código de prestación (base64)
    let id_solicitud_prestacion;
    try {
      const decoded = Buffer.from(codigo_prestacion, 'base64').toString('utf-8');
      id_solicitud_prestacion = parseInt(decoded);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Código de prestación inválido'
      });
    }

    // Verificar que la prestación existe y pertenece al paciente con ese DNI
    const [prestaciones] = await connection.query(
      `SELECT sp.*, ss.dni_afiliado, ss.nombre_afiliado, ss.apellido_afiliado
       FROM sist_solicitudes_prestaciones sp
       INNER JOIN sist_solicitudes_said ss ON sp.id_solicitud = ss.id_solicitud
       WHERE sp.id_solicitud_prestacion = ? AND ss.dni_afiliado = ? AND sp.estado_autorizacion = 'APROBADA'`,
      [id_solicitud_prestacion, dni_paciente]
    );

    if (prestaciones.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Prestación no encontrada o DNI incorrecto'
      });
    }

    const prestacion = prestaciones[0];

    // Verificar que hay cantidad disponible
    const cantidadDisponible = prestacion.cantidad_autorizada - (prestacion.cantidad_consumida || 0);
    if (cantidadDisponible <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay prestaciones disponibles para consumir'
      });
    }

    // Verificar si ya hay un token activo (no expirado y no usado)
    const [tokensActivos] = await connection.query(
      `SELECT * FROM sist_tokens_prestaciones
       WHERE id_solicitud_prestacion = ?
         AND usado = FALSE
         AND TIMESTAMPDIFF(MINUTE, fecha_generacion, NOW()) < 30
       ORDER BY fecha_generacion DESC
       LIMIT 1`,
      [id_solicitud_prestacion]
    );

    if (tokensActivos.length > 0) {
      // Ya hay un token activo, devolver ese
      return res.json({
        success: true,
        message: 'Ya existe un token activo para esta prestación',
        data: {
          token: tokensActivos[0].token,
          prestacion: {
            descripcion: prestacion.descripcion_prestacion,
            cantidad_disponible: cantidadDisponible
          },
          expira_en_minutos: 30 - Math.floor((Date.now() - new Date(tokensActivos[0].fecha_generacion)) / 60000)
        }
      });
    }

    // Generar nuevo token
    const codigoToken = generarCodigoToken();
    const fechaExpiracion = new Date(Date.now() + 30 * 60 * 1000); // 30 minutos desde ahora

    const [result] = await connection.query(
      `INSERT INTO sist_tokens_prestaciones
       (id_solicitud_prestacion, token, dni_afiliado, fecha_generacion, fecha_expiracion, minutos_validez, estado, usado)
       VALUES (?, ?, ?, NOW(), ?, 30, 'ACTIVO', FALSE)`,
      [id_solicitud_prestacion, codigoToken, prestacion.dni_afiliado, fechaExpiracion]
    );

    res.json({
      success: true,
      message: 'Token generado exitosamente',
      data: {
        token: codigoToken,
        prestacion: {
          descripcion: prestacion.descripcion_prestacion,
          cantidad_disponible: cantidadDisponible
        },
        expira_en_minutos: 30
      }
    });

  } catch (error) {
    console.error('Error al generar token público:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar token',
      error: error.message
    });
  } finally {
    connection.release();
  }
};
