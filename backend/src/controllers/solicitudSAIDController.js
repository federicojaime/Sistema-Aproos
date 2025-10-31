import SolicitudSAID from '../models/SolicitudSAID.js';
import pool, { query } from '../config/database.js';
import {
  sendSolicitudCreadaEmail,
  sendSolicitudAprobadaEmail,
  sendSolicitudRechazadaEmail,
  sendSolicitudObservadaEmail,
  sendSolicitudAsignadaEmail,
} from '../services/emailService.js';

/**
 * Crear nueva solicitud SAID completa
 */
export const crearSolicitud = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      // Datos del afiliado
      afiliado,
      // Datos del familiar
      familiar,
      // CUD
      cud,
      // Prestadores
      prestadores_dii,
      prestadores_dis,
      prestadores_trd,
      // Prestaciones (carrito)
      prestaciones,
    } = req.body;

    // 1. Crear solicitud principal
    const { id, numero_solicitud } = await SolicitudSAID.create(
      {
        ...afiliado,
        ...familiar,
        ...cud,
      },
      req.user.id,
      req.user.id_obra_social
    );

    // 2. Agregar prestadores DII y sus prestaciones
    if (prestadores_dii && prestadores_dii.length > 0) {
      for (const prestadorDII of prestadores_dii) {
        const idPrestadorDII = await SolicitudSAID.addPrestadorDII(id, prestadorDII);

        // Agregar prestaciones de este prestador
        const prestacionesDII = prestaciones.filter(p => p.tipo_prestador === 'DII' && p.prestador_index === prestadorDII.index);
        for (const prestacion of prestacionesDII) {
          await SolicitudSAID.addPrestacion(id, {
            ...prestacion,
            tipo_prestador: 'DII',
            id_prestador_referencia: idPrestadorDII,
          });
        }
      }
    }

    // 3. Agregar prestadores DIS y sus prestaciones
    if (prestadores_dis && prestadores_dis.length > 0) {
      for (const prestadorDIS of prestadores_dis) {
        const idPrestadorDIS = await SolicitudSAID.addPrestadorDIS(id, prestadorDIS);

        // Agregar prestaciones de este prestador
        const prestacionesDIS = prestaciones.filter(p => p.tipo_prestador === 'DIS' && p.prestador_index === prestadorDIS.index);
        for (const prestacion of prestacionesDIS) {
          await SolicitudSAID.addPrestacion(id, {
            ...prestacion,
            tipo_prestador: 'DIS',
            id_prestador_referencia: idPrestadorDIS,
          });
        }
      }
    }

    // 4. Agregar prestadores TRD con rutas y prestaciones
    if (prestadores_trd && prestadores_trd.length > 0) {
      for (const prestadorTRD of prestadores_trd) {
        const idPrestadorTRD = await SolicitudSAID.addPrestadorTRD(id, prestadorTRD);

        // Agregar rutas de este prestador
        if (prestadorTRD.rutas && prestadorTRD.rutas.length > 0) {
          for (const ruta of prestadorTRD.rutas) {
            await SolicitudSAID.addRutaTransporte(idPrestadorTRD, ruta);
          }
        }

        // Agregar prestaciones de este prestador
        const prestacionesTRD = prestaciones.filter(p => p.tipo_prestador === 'TRD' && p.prestador_index === prestadorTRD.index);
        for (const prestacion of prestacionesTRD) {
          await SolicitudSAID.addPrestacion(id, {
            ...prestacion,
            tipo_prestador: 'TRD',
            id_prestador_referencia: idPrestadorTRD,
          });
        }
      }
    }

    await connection.commit();

    // Obtener solicitud completa
    const solicitudCompleta = await SolicitudSAID.findById(id);

    // Enviar email de notificación
    try {
      await sendSolicitudCreadaEmail(
        { ...solicitudCompleta, id, numero_solicitud },
        req.user
      );
    } catch (emailError) {
      console.error('Error al enviar email de solicitud creada:', emailError);
      // No fallar la creación si el email falla
    }

    res.status(201).json({
      success: true,
      message: 'Solicitud SAID creada exitosamente',
      data: {
        id_solicitud: id,
        numero_solicitud,
        solicitud: solicitudCompleta,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error al crear solicitud SAID:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear solicitud SAID',
      error: error.message,
    });
  } finally {
    connection.release();
  }
};

/**
 * Obtener solicitud por ID
 */
export const getSolicitudById = async (req, res) => {
  try {
    const { id } = req.params;

    const solicitud = await SolicitudSAID.findById(id);

    if (!solicitud) {
      return res.status(404).json({
        success: false,
        message: 'Solicitud no encontrada',
      });
    }

    // Verificar permisos de obra social
    if (solicitud.id_obra_social !== req.user.id_obra_social && !req.user.roles.includes('SUPER_ADMIN')) {
      return res.status(403).json({
        success: false,
        message: 'No tiene permisos para ver esta solicitud',
      });
    }

    res.json({
      success: true,
      data: solicitud,
    });
  } catch (error) {
    console.error('Error al obtener solicitud:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener solicitud',
      error: error.message,
    });
  }
};

/**
 * Listar solicitudes
 */
export const getSolicitudes = async (req, res) => {
  try {
    const { estado, search, limit } = req.query;

    const filtros = {
      id_obra_social: req.user.id_obra_social,
      estado,
      search,
      limit: limit || 50,
    };

    // Si es SUPER_ADMIN, puede ver todas las obras sociales
    if (req.user.roles.includes('SUPER_ADMIN')) {
      delete filtros.id_obra_social;
    }

    const solicitudes = await SolicitudSAID.list(filtros);

    res.json({
      success: true,
      data: solicitudes,
    });
  } catch (error) {
    console.error('Error al listar solicitudes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al listar solicitudes',
      error: error.message,
    });
  }
};

/**
 * Obtener estadísticas
 */
export const getEstadisticas = async (req, res) => {
  try {
    const idObraSocial = req.user.roles.includes('SUPER_ADMIN') ? null : req.user.id_obra_social;

    const estadisticas = await SolicitudSAID.getEstadisticas(idObraSocial);

    res.json({
      success: true,
      data: estadisticas,
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message,
    });
  }
};

/**
 * Asignar auditor a solicitud
 */
export const asignarAuditor = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_auditor } = req.body;

    if (!id_auditor) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere el ID del auditor',
      });
    }

    await SolicitudSAID.asignarAuditor(id, id_auditor, req.user.id);

    // Obtener datos para el email
    const solicitud = await SolicitudSAID.findById(id);
    const auditor = await query(
      'SELECT id_usuario, username, email, nombre, apellido FROM sist_usuarios WHERE id_usuario = ?',
      [id_auditor]
    );

    // Enviar email al auditor
    if (auditor && auditor.length > 0) {
      try {
        await sendSolicitudAsignadaEmail(solicitud, auditor[0]);
      } catch (emailError) {
        console.error('Error al enviar email de asignación:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Auditor asignado exitosamente',
    });
  } catch (error) {
    console.error('Error al asignar auditor:', error);
    res.status(500).json({
      success: false,
      message: 'Error al asignar auditor',
      error: error.message,
    });
  }
};

/**
 * Aprobar solicitud (completa o prestaciones individuales)
 */
export const aprobarSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const { observaciones, prestaciones_aprobadas, solo_prestaciones } = req.body;

    // Actualizar estado de prestaciones individuales si se proporciona
    if (prestaciones_aprobadas && prestaciones_aprobadas.length > 0) {
      for (const prest of prestaciones_aprobadas) {
        await query(
          `UPDATE sist_solicitudes_prestaciones
           SET estado_autorizacion = ?, codigo_autorizado = ?, cantidad_autorizada = ?, observaciones = ?
           WHERE id_solicitud_prestacion = ?`,
          [
            prest.estado_autorizacion || 'APROBADA',
            prest.codigo_autorizado || null,
            prest.cantidad_autorizada || prest.frecuencia_mensual,
            prest.observaciones || null,
            prest.id_solicitud_prestacion,
          ]
        );

        // Si la prestación fue aprobada, crear notificación
        if ((prest.estado_autorizacion || 'APROBADA') === 'APROBADA') {
          try {
            // Obtener datos de la solicitud para el email
            const [solicitudData] = await query(
              `SELECT ss.email, ss.familiar_email, ss.nombre_afiliado, ss.apellido_afiliado,
                      ss.numero_solicitud, sp.codigo_prestacion, sp.descripcion_prestacion,
                      sp.cantidad_autorizada
               FROM sist_solicitudes_said ss
               INNER JOIN sist_solicitudes_prestaciones sp ON ss.id_solicitud = sp.id_solicitud
               WHERE sp.id_solicitud_prestacion = ?`,
              [prest.id_solicitud_prestacion]
            );

            if (solicitudData.length > 0) {
              const data = solicitudData[0];

              // Usar email del paciente o del familiar responsable
              const emailDestinatario = data.email || data.familiar_email;

              // Solo crear notificación si hay un email disponible
              if (emailDestinatario) {
                // Generar código seguro encriptado para el link
                const codigoPrestacion = Buffer.from(prest.id_solicitud_prestacion.toString()).toString('base64');
                const linkGenerarToken = `${process.env.FRONTEND_URL}/generar-token?c=${codigoPrestacion}`;

                await query(
                  `INSERT INTO sist_notificaciones_prestaciones
                   (id_solicitud_prestacion, tipo_notificacion, destinatario_tipo, email_destinatario, asunto, mensaje)
                   VALUES (?, 'APROBACION', 'PACIENTE', ?, ?, ?)`,
                  [
                    prest.id_solicitud_prestacion,
                    emailDestinatario,
                    `Prestación Aprobada - Solicitud ${data.numero_solicitud}`,
                    `Estimado/a ${data.nombre_afiliado} ${data.apellido_afiliado},

Su prestación ha sido aprobada:
- Código: ${data.codigo_prestacion}
- Descripción: ${data.descripcion_prestacion}
- Cantidad autorizada: ${data.cantidad_autorizada}

Para generar el token y consumir esta prestación, ingrese al siguiente enlace:
${linkGenerarToken}

Instrucciones:
1. Haga clic en el enlace de arriba
2. Ingrese su DNI para verificar su identidad
3. Se generará un código de 6 caracteres válido por 30 minutos
4. Comparta ese código con su prestador para que registre el consumo

Importante: El token solo puede usarse una vez y expira en 30 minutos.

Saludos,
APROOS`
                  ]
                );

                console.log(`✅ Notificación de aprobación creada para prestación ${prest.id_solicitud_prestacion} - Email: ${emailDestinatario}`);
              } else {
                console.warn(`⚠️  No se pudo crear notificación para prestación ${prest.id_solicitud_prestacion}: No hay email del paciente o familiar`);
              }
            }
          } catch (notifError) {
            console.error('Error al crear notificación de aprobación:', notifError);
            // No fallar la aprobación si falla la notificación
          }
        }
      }

      // Si solo estamos actualizando prestaciones individuales, no cambiar estado de solicitud
      if (solo_prestaciones) {
        return res.json({
          success: true,
          message: 'Prestaciones actualizadas exitosamente',
        });
      }
    }

    // Aprobar solicitud completa
    await SolicitudSAID.aprobar(id, req.user.id, observaciones);

    // Crear notificaciones para todas las prestaciones aprobadas
    try {
      const prestacionesAprobadas = await query(
        `SELECT sp.id_solicitud_prestacion, sp.codigo_prestacion, sp.descripcion_prestacion,
                sp.cantidad_autorizada, ss.email, ss.familiar_email, ss.nombre_afiliado,
                ss.apellido_afiliado, ss.numero_solicitud
         FROM sist_solicitudes_prestaciones sp
         INNER JOIN sist_solicitudes_said ss ON sp.id_solicitud = ss.id_solicitud
         WHERE ss.id_solicitud = ? AND sp.estado_autorizacion = 'APROBADA'`,
        [id]
      );

      for (const prest of prestacionesAprobadas) {
        const emailDestinatario = prest.email || prest.familiar_email;

        if (emailDestinatario) {
          // Generar código seguro encriptado para el link
          const codigoPrestacion = Buffer.from(prest.id_solicitud_prestacion.toString()).toString('base64');
          const linkGenerarToken = `${process.env.FRONTEND_URL}/generar-token?c=${codigoPrestacion}`;

          await query(
            `INSERT INTO sist_notificaciones_prestaciones
             (id_solicitud_prestacion, tipo_notificacion, destinatario_tipo, email_destinatario, asunto, mensaje)
             VALUES (?, 'APROBACION', 'PACIENTE', ?, ?, ?)`,
            [
              prest.id_solicitud_prestacion,
              emailDestinatario,
              `Prestación Aprobada - Solicitud ${prest.numero_solicitud}`,
              `Estimado/a ${prest.nombre_afiliado} ${prest.apellido_afiliado},

Su prestación ha sido aprobada:
- Código: ${prest.codigo_prestacion}
- Descripción: ${prest.descripcion_prestacion}
- Cantidad autorizada: ${prest.cantidad_autorizada}

Para generar el token y consumir esta prestación, ingrese al siguiente enlace:
${linkGenerarToken}

Instrucciones:
1. Haga clic en el enlace de arriba
2. Ingrese su DNI para verificar su identidad
3. Se generará un código de 6 caracteres válido por 30 minutos
4. Comparta ese código con su prestador para que registre el consumo

Importante: El token solo puede usarse una vez y expira en 30 minutos.

Saludos,
APROOS`
            ]
          );

          console.log(`✅ Notificación de aprobación creada para prestación ${prest.id_solicitud_prestacion} - Email: ${emailDestinatario}`);
        } else {
          console.warn(`⚠️  No se pudo crear notificación para prestación ${prest.id_solicitud_prestacion}: No hay email del paciente o familiar`);
        }
      }
    } catch (notifError) {
      console.error('Error al crear notificaciones de prestaciones:', notifError);
      // No fallar la aprobación si fallan las notificaciones
    }

    // Enviar email de aprobación (legacy)
    const solicitudAprobada = await SolicitudSAID.findById(id);
    try {
      await sendSolicitudAprobadaEmail(solicitudAprobada, req.user);
    } catch (emailError) {
      console.error('Error al enviar email de aprobación:', emailError);
    }

    res.json({
      success: true,
      message: 'Solicitud aprobada exitosamente',
    });
  } catch (error) {
    console.error('Error al aprobar solicitud:', error);
    res.status(500).json({
      success: false,
      message: 'Error al aprobar solicitud',
      error: error.message,
    });
  }
};

/**
 * Rechazar solicitud
 */
export const rechazarSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const { motivo } = req.body;

    if (!motivo) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere el motivo del rechazo',
      });
    }

    await SolicitudSAID.rechazar(id, req.user.id, motivo);

    // Enviar email de rechazo
    const solicitudRechazada = await SolicitudSAID.findById(id);
    try {
      await sendSolicitudRechazadaEmail(solicitudRechazada, req.user, motivo);
    } catch (emailError) {
      console.error('Error al enviar email de rechazo:', emailError);
    }

    res.json({
      success: true,
      message: 'Solicitud rechazada',
    });
  } catch (error) {
    console.error('Error al rechazar solicitud:', error);
    res.status(500).json({
      success: false,
      message: 'Error al rechazar solicitud',
      error: error.message,
    });
  }
};

/**
 * Observar solicitud
 */
export const observarSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const { observaciones } = req.body;

    if (!observaciones) {
      return res.status(400).json({
        success: false,
        message: 'Se requieren las observaciones',
      });
    }

    await query(
      `UPDATE sist_solicitudes_said
       SET estado = 'OBSERVADA', observaciones_auditor = ?, modificado_por = ?, fecha_modificacion = CURRENT_TIMESTAMP
       WHERE id_solicitud = ?`,
      [observaciones, req.user.id, id]
    );

    await SolicitudSAID.updateEstado(id, 'OBSERVADA', req.user.id, observaciones);

    // Enviar email de observación
    const solicitudObservada = await SolicitudSAID.findById(id);
    try {
      await sendSolicitudObservadaEmail(solicitudObservada, req.user, observaciones);
    } catch (emailError) {
      console.error('Error al enviar email de observación:', emailError);
    }

    res.json({
      success: true,
      message: 'Solicitud observada',
    });
  } catch (error) {
    console.error('Error al observar solicitud:', error);
    res.status(500).json({
      success: false,
      message: 'Error al observar solicitud',
      error: error.message,
    });
  }
};
