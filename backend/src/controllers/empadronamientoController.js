import Empadronamiento from '../models/Empadronamiento.js';
import pool from '../config/database.js';

/**
 * Obtener todas las solicitudes con filtros
 */
export const getAll = async (req, res) => {
  try {
    const filters = {
      id_obra_social: req.user.id_obra_social,
      ...req.query
    };

    // Si es SUPER_ADMIN, puede ver todas las obras sociales
    if (req.user.roles.includes('SUPER_ADMIN')) {
      delete filters.id_obra_social;
    }

    // Si es proveedor, solo ver sus propias solicitudes
    if (req.user.roles.includes('PROVEEDOR') || req.user.roles.includes('PROVEEDOR_ADMIN')) {
      if (req.user.id_proveedor) {
        filters.id_proveedor = req.user.id_proveedor;
      }
    }

    // Si es auditor, solo ver solicitudes asignadas o pendientes
    if (req.user.roles.some(r => r.includes('AUDITOR')) && req.query.misAsignadas) {
      const auditorInfo = await pool.execute(
        `SELECT id_auditor FROM sist_auditores WHERE id_usuario = ?`,
        [req.user.id]
      );

      if (auditorInfo[0].length > 0) {
        filters.id_auditor = auditorInfo[0][0].id_auditor;
      }
    }

    const solicitudes = await Empadronamiento.getAll(filters);

    res.json({
      success: true,
      data: solicitudes,
      total: solicitudes.length
    });
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener solicitudes',
      error: error.message
    });
  }
};

/**
 * Obtener una solicitud por ID
 */
export const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const solicitud = await Empadronamiento.findById(id);

    if (!solicitud) {
      return res.status(404).json({
        success: false,
        message: 'Solicitud no encontrada'
      });
    }

    // Verificar permisos de acceso
    if (!req.user.roles.includes('SUPER_ADMIN')) {
      if (solicitud.id_obra_social !== req.user.id_obra_social) {
        return res.status(403).json({
          success: false,
          message: 'No tienes permiso para ver esta solicitud'
        });
      }
    }

    // Obtener historial
    const historial = await Empadronamiento.getHistorial(id);

    res.json({
      success: true,
      data: {
        ...solicitud,
        historial
      }
    });
  } catch (error) {
    console.error('Error al obtener solicitud:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener solicitud',
      error: error.message
    });
  }
};

/**
 * Crear nueva solicitud de empadronamiento
 */
export const create = async (req, res) => {
  try {
    const data = {
      ...req.body,
      id_obra_social: req.user.id_obra_social
    };

    // Obtener id_proveedor del usuario
    if (req.user.id_proveedor) {
      data.id_proveedor_solicitante = req.user.id_proveedor;
    } else {
      return res.status(400).json({
        success: false,
        message: 'El usuario no está asociado a un proveedor'
      });
    }

    const result = await Empadronamiento.create(data);

    res.status(201).json({
      success: true,
      message: 'Solicitud creada exitosamente',
      data: result
    });
  } catch (error) {
    console.error('Error al crear solicitud:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear solicitud',
      error: error.message
    });
  }
};

/**
 * Actualizar estado de solicitud
 */
export const updateEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, comentario } = req.body;

    const solicitud = await Empadronamiento.findById(id);

    if (!solicitud) {
      return res.status(404).json({
        success: false,
        message: 'Solicitud no encontrada'
      });
    }

    // Validar transiciones de estado
    const validTransitions = {
      'BORRADOR': ['ENVIADO', 'CANCELADO'],
      'ENVIADO': ['EN_REVISION', 'CANCELADO'],
      'EN_REVISION': ['OBSERVADO', 'APROBADO', 'RECHAZADO'],
      'OBSERVADO': ['EN_REVISION', 'RECHAZADO'],
      'APROBADO': [],
      'RECHAZADO': [],
      'CANCELADO': []
    };

    if (!validTransitions[solicitud.estado]?.includes(estado)) {
      return res.status(400).json({
        success: false,
        message: `No se puede cambiar de ${solicitud.estado} a ${estado}`
      });
    }

    await Empadronamiento.updateEstado(id, estado, req.user.id, comentario);

    res.json({
      success: true,
      message: 'Estado actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar estado',
      error: error.message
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

    await Empadronamiento.asignarAuditor(id, id_auditor, req.user.id);

    res.json({
      success: true,
      message: 'Auditor asignado exitosamente'
    });
  } catch (error) {
    console.error('Error al asignar auditor:', error);
    res.status(500).json({
      success: false,
      message: 'Error al asignar auditor',
      error: error.message
    });
  }
};

/**
 * Aprobar solicitud
 */
export const aprobar = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener id_auditor del usuario
    const [auditorInfo] = await pool.execute(
      `SELECT id_auditor FROM sist_auditores WHERE id_usuario = ?`,
      [req.user.id]
    );

    if (auditorInfo.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'El usuario no es un auditor'
      });
    }

    await Empadronamiento.aprobar(id, auditorInfo[0].id_auditor, req.user.id);

    res.json({
      success: true,
      message: 'Solicitud aprobada exitosamente'
    });
  } catch (error) {
    console.error('Error al aprobar solicitud:', error);
    res.status(500).json({
      success: false,
      message: 'Error al aprobar solicitud',
      error: error.message
    });
  }
};

/**
 * Rechazar solicitud
 */
export const rechazar = async (req, res) => {
  try {
    const { id } = req.params;
    const { motivo } = req.body;

    if (!motivo) {
      return res.status(400).json({
        success: false,
        message: 'El motivo es requerido'
      });
    }

    const [auditorInfo] = await pool.execute(
      `SELECT id_auditor FROM sist_auditores WHERE id_usuario = ?`,
      [req.user.id]
    );

    if (auditorInfo.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'El usuario no es un auditor'
      });
    }

    await Empadronamiento.rechazar(id, auditorInfo[0].id_auditor, motivo, req.user.id);

    res.json({
      success: true,
      message: 'Solicitud rechazada'
    });
  } catch (error) {
    console.error('Error al rechazar solicitud:', error);
    res.status(500).json({
      success: false,
      message: 'Error al rechazar solicitud',
      error: error.message
    });
  }
};

/**
 * Observar solicitud (requiere correcciones)
 */
export const observar = async (req, res) => {
  try {
    const { id } = req.params;
    const { observaciones } = req.body;

    if (!observaciones) {
      return res.status(400).json({
        success: false,
        message: 'Las observaciones son requeridas'
      });
    }

    await Empadronamiento.observar(id, observaciones, req.user.id);

    res.json({
      success: true,
      message: 'Solicitud observada. Se notificará al proveedor.'
    });
  } catch (error) {
    console.error('Error al observar solicitud:', error);
    res.status(500).json({
      success: false,
      message: 'Error al observar solicitud',
      error: error.message
    });
  }
};

/**
 * Obtener estadísticas
 */
export const getEstadisticas = async (req, res) => {
  try {
    let id_obra_social = req.user.id_obra_social;

    // Si es SUPER_ADMIN, puede ver stats de todas
    if (req.user.roles.includes('SUPER_ADMIN') && req.query.id_obra_social) {
      id_obra_social = req.query.id_obra_social;
    }

    const stats = await Empadronamiento.getEstadisticas(id_obra_social);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
};
