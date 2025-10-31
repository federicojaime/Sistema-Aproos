import pool from '../config/database.js';
import { query as dbQuery } from '../config/database.js';

/**
 * Obtener historial completo del paciente por DNI
 */
export const getHistorialByDNI = async (req, res) => {
  try {
    const { dni } = req.params;

    if (!dni) {
      return res.status(400).json({
        success: false,
        message: 'DNI del paciente es requerido',
      });
    }

    // Obtener información del paciente desde rec_paciente
    const pacienteInfo = await dbQuery(
      `SELECT
        dni,
        nombre,
        apellido,
        fecnac as fecha_nacimiento,
        sexo,
        telefono,
        email
      FROM rec_paciente
      WHERE dni = ?
      LIMIT 1`,
      [dni]
    );

    if (!pacienteInfo || pacienteInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Paciente no encontrado',
      });
    }

    const pacienteData = pacienteInfo[0];

    // Obtener todas las solicitudes de empadronamiento
    const empadronamientos = await dbQuery(
      `SELECT
        e.*,
        os.sigla as obra_social_sigla,
        os.descripcion as obra_social_nombre,
        CONCAT(u_aud.nombre, ' ', u_aud.apellido) as auditor_nombre,
        u_aud.email as auditor_email
      FROM sist_empadronamiento_said e
      INNER JOIN rec_paciente p ON e.id_paciente = p.id
      LEFT JOIN rec_obrasoc os ON e.id_obra_social = os.id
      LEFT JOIN sist_auditores aud ON e.id_auditor_asignado = aud.id_auditor
      LEFT JOIN sist_usuarios u_aud ON aud.id_usuario = u_aud.id_usuario
      WHERE p.dni = ?
      ORDER BY e.fecha_alta DESC`,
      [dni]
    );

    // Obtener todas las solicitudes SAID
    const solicitudesSAID = await dbQuery(
      `SELECT
        s.id_solicitud,
        s.numero_solicitud,
        s.fecha_creacion,
        s.estado,
        s.observaciones_auditor,
        s.fecha_modificacion,
        os.sigla as obra_social_sigla,
        os.descripcion as obra_social_nombre,
        CONCAT(u_aud.nombre, ' ', u_aud.apellido) as auditor_nombre
      FROM sist_solicitudes_said s
      LEFT JOIN rec_obrasoc os ON s.id_obra_social = os.id
      LEFT JOIN sist_usuarios u_aud ON s.id_auditor = u_aud.id_usuario
      WHERE s.dni_afiliado = ?
      ORDER BY s.fecha_creacion DESC`,
      [dni]
    );

    // Para cada solicitud SAID, obtener sus prestaciones
    for (let solicitud of solicitudesSAID) {
      const prestaciones = await dbQuery(
        `SELECT
          sp.*,
          n.codigo as nomenclador_codigo,
          n.descripcion as nomenclador_descripcion,
          n.valor as nomenclador_valor
        FROM sist_solicitudes_prestaciones sp
        LEFT JOIN sist_nomenclador_prestaciones n ON sp.id_prestacion = n.id_prestacion
        WHERE sp.id_solicitud = ?
        ORDER BY sp.id_solicitud_prestacion`,
        [solicitud.id_solicitud]
      );
      solicitud.prestaciones = prestaciones;
    }

    // Calcular estadísticas
    const estadisticas = {
      empadronamiento: {
        total: empadronamientos.length,
        aprobados: empadronamientos.filter(e => e.estado === 'APROBADO').length,
        rechazados: empadronamientos.filter(e => e.estado === 'RECHAZADO').length,
        pendientes: empadronamientos.filter(e => e.estado === 'PENDIENTE').length,
      },
      solicitudesSAID: {
        total: solicitudesSAID.length,
        aprobadas: solicitudesSAID.filter(s => s.estado === 'APROBADA').length,
        rechazadas: solicitudesSAID.filter(s => s.estado === 'RECHAZADA').length,
        pendientes: solicitudesSAID.filter(s => s.estado === 'PENDIENTE').length,
        enRevision: solicitudesSAID.filter(s => s.estado === 'EN_REVISION').length,
        observadas: solicitudesSAID.filter(s => s.estado === 'OBSERVADA').length,
      },
      totalPrestaciones: solicitudesSAID.reduce((sum, s) => sum + (s.prestaciones?.length || 0), 0),
    };

    res.json({
      success: true,
      data: {
        paciente: pacienteData,
        empadronamientos,
        solicitudesSAID,
        estadisticas,
      },
    });
  } catch (error) {
    console.error('Error al obtener historial del paciente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener historial del paciente',
      error: error.message,
    });
  }
};

/**
 * Obtener historial completo del paciente por ID
 */
export const getHistorialByID = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID del paciente es requerido',
      });
    }

    // Obtener información del paciente
    const paciente = await dbQuery(
      `SELECT * FROM rec_paciente WHERE id = ? LIMIT 1`,
      [id]
    );

    if (!paciente || paciente.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Paciente no encontrado',
      });
    }

    const pacienteInfo = paciente[0];

    // Reutilizar la función getHistorialByDNI
    req.params.dni = pacienteInfo.dni;
    return getHistorialByDNI(req, res);
  } catch (error) {
    console.error('Error al obtener historial del paciente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener historial del paciente',
      error: error.message,
    });
  }
};

/**
 * Buscar pacientes por nombre, apellido o DNI
 */
export const buscarPacientes = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'El término de búsqueda debe tener al menos 2 caracteres',
      });
    }

    const pacientes = await dbQuery(
      `SELECT DISTINCT
        p.id,
        p.dni,
        p.nombre,
        p.apellido,
        p.fecnac as fecha_nacimiento,
        p.sexo,
        p.telefono,
        p.email,
        COUNT(DISTINCT e.id_empadronamiento) as total_empadronamientos,
        COUNT(DISTINCT s.id_solicitud) as total_solicitudes_said
      FROM rec_paciente p
      LEFT JOIN sist_empadronamiento_said e ON p.id = e.id_paciente
      LEFT JOIN sist_solicitudes_said s ON p.dni = s.dni_afiliado
      WHERE
        p.idobrasocial = 12
        AND (
          p.dni LIKE ? OR
          p.nombre LIKE ? OR
          p.apellido LIKE ? OR
          CONCAT(p.nombre, ' ', p.apellido) LIKE ? OR
          CONCAT(p.apellido, ' ', p.nombre) LIKE ?
        )
      GROUP BY p.id
      ORDER BY p.apellido, p.nombre
      LIMIT 50`,
      [`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`]
    );

    res.json({
      success: true,
      data: pacientes,
      total: pacientes.length,
    });
  } catch (error) {
    console.error('Error al buscar pacientes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al buscar pacientes',
      error: error.message,
    });
  }
};
