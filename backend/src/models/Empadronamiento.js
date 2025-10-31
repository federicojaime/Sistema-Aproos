import pool from '../config/database.js';

class Empadronamiento {
  /**
   * Crear nueva solicitud de empadronamiento
   */
  static async create(data) {
    const {
      id_obra_social,
      id_paciente,
      id_proveedor_solicitante,
      cud_numero,
      cud_fecha_vencimiento,
      cud_plazo_validez,
      orientacion_prestacional,
      observaciones
    } = data;

    // Generar número de solicitud único
    const numero_solicitud = await this.generateNumeroSolicitud(id_obra_social);

    const [result] = await pool.execute(
      `INSERT INTO sist_empadronamiento_said
       (id_obra_social, id_paciente, id_proveedor_solicitante, numero_solicitud,
        cud_numero, cud_fecha_vencimiento, cud_plazo_validez, orientacion_prestacional,
        observaciones, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'BORRADOR')`,
      [
        id_obra_social,
        id_paciente,
        id_proveedor_solicitante,
        numero_solicitud,
        cud_numero,
        cud_fecha_vencimiento,
        cud_plazo_validez,
        orientacion_prestacional,
        observaciones
      ]
    );

    return {
      id_empadronamiento: result.insertId,
      numero_solicitud
    };
  }

  /**
   * Generar número de solicitud único
   */
  static async generateNumeroSolicitud(id_obra_social) {
    const year = new Date().getFullYear();

    const [rows] = await pool.execute(
      `SELECT COUNT(*) as total
       FROM sist_empadronamiento_said
       WHERE id_obra_social = ? AND YEAR(fecha_alta) = ?`,
      [id_obra_social, year]
    );

    const consecutivo = (rows[0].total + 1).toString().padStart(6, '0');

    return `SAID-${year}-${consecutivo}`;
  }

  /**
   * Buscar por ID
   */
  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT e.*,
              p.nombre as paciente_nombre,
              p.apellido as paciente_apellido,
              p.dni as paciente_dni,
              p.numeroafiliado as paciente_numeroafiliado,
              prov.razon_social as proveedor_razon_social,
              aud.id_usuario as auditor_usuario_id,
              CONCAT(u_aud.nombre, ' ', u_aud.apellido) as auditor_nombre
       FROM sist_empadronamiento_said e
       INNER JOIN rec_paciente p ON e.id_paciente = p.id
       INNER JOIN sist_proveedores prov ON e.id_proveedor_solicitante = prov.id_proveedor
       LEFT JOIN sist_auditores aud ON e.id_auditor_asignado = aud.id_auditor
       LEFT JOIN sist_usuarios u_aud ON aud.id_usuario = u_aud.id_usuario
       WHERE e.id_empadronamiento = ?`,
      [id]
    );

    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * Buscar por número de solicitud
   */
  static async findByNumero(numero_solicitud) {
    const [rows] = await pool.execute(
      `SELECT e.*,
              p.nombre as paciente_nombre,
              p.apellido as paciente_apellido,
              p.dni as paciente_dni
       FROM sist_empadronamiento_said e
       INNER JOIN rec_paciente p ON e.id_paciente = p.id
       WHERE e.numero_solicitud = ?`,
      [numero_solicitud]
    );

    return rows.length > 0 ? rows[0] : null;
  }

  /**
   * Obtener todas las solicitudes con filtros
   */
  static async getAll(filters = {}) {
    let query = `
      SELECT e.id_empadronamiento, e.numero_solicitud, e.estado,
             e.fecha_envio, e.fecha_revision, e.fecha_resolucion, e.fecha_alta,
             p.nombre as paciente_nombre, p.apellido as paciente_apellido,
             p.dni as paciente_dni, p.numeroafiliado,
             prov.razon_social as proveedor_razon_social,
             CONCAT(u_aud.nombre, ' ', u_aud.apellido) as auditor_nombre,
             os.sigla as obra_social
      FROM sist_empadronamiento_said e
      INNER JOIN rec_paciente p ON e.id_paciente = p.id
      INNER JOIN sist_proveedores prov ON e.id_proveedor_solicitante = prov.id_proveedor
      INNER JOIN rec_obrasoc os ON e.id_obra_social = os.id
      LEFT JOIN sist_auditores aud ON e.id_auditor_asignado = aud.id_auditor
      LEFT JOIN sist_usuarios u_aud ON aud.id_usuario = u_aud.id_usuario
      WHERE e.activo = 1
    `;

    const params = [];

    if (filters.id_obra_social) {
      query += ` AND e.id_obra_social = ?`;
      params.push(filters.id_obra_social);
    }

    if (filters.id_proveedor) {
      query += ` AND e.id_proveedor_solicitante = ?`;
      params.push(filters.id_proveedor);
    }

    if (filters.id_auditor) {
      query += ` AND e.id_auditor_asignado = ?`;
      params.push(filters.id_auditor);
    }

    if (filters.estado) {
      query += ` AND e.estado = ?`;
      params.push(filters.estado);
    }

    if (filters.search) {
      query += ` AND (e.numero_solicitud LIKE ? OR p.nombre LIKE ? OR p.apellido LIKE ? OR p.dni LIKE ?)`;
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    query += ` ORDER BY e.fecha_alta DESC`;

    if (filters.limit) {
      query += ` LIMIT ?`;
      params.push(parseInt(filters.limit));
    }

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  /**
   * Actualizar estado de solicitud
   */
  static async updateEstado(id, nuevoEstado, userId, comentario = null) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // Obtener estado actual
      const [current] = await connection.execute(
        `SELECT estado FROM sist_empadronamiento_said WHERE id_empadronamiento = ?`,
        [id]
      );

      const estadoAnterior = current[0]?.estado;

      // Actualizar estado
      const updateFields = ['estado = ?'];
      const updateParams = [nuevoEstado];

      if (nuevoEstado === 'ENVIADO') {
        updateFields.push('fecha_envio = NOW()');
      } else if (nuevoEstado === 'EN_REVISION') {
        updateFields.push('fecha_revision = NOW()');
      } else if (['APROBADO', 'RECHAZADO'].includes(nuevoEstado)) {
        updateFields.push('fecha_resolucion = NOW()');
      }

      updateParams.push(id);

      await connection.execute(
        `UPDATE sist_empadronamiento_said SET ${updateFields.join(', ')} WHERE id_empadronamiento = ?`,
        updateParams
      );

      // Registrar en historial
      await connection.execute(
        `INSERT INTO sist_empadronamiento_historial_estados
         (id_empadronamiento, estado_anterior, estado_nuevo, id_usuario, comentario)
         VALUES (?, ?, ?, ?, ?)`,
        [id, estadoAnterior, nuevoEstado, userId, comentario]
      );

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Asignar auditor a solicitud
   */
  static async asignarAuditor(id, id_auditor, userId) {
    await pool.execute(
      `UPDATE sist_empadronamiento_said
       SET id_auditor_asignado = ?
       WHERE id_empadronamiento = ?`,
      [id_auditor, id]
    );

    // Cambiar a estado EN_REVISION
    await this.updateEstado(id, 'EN_REVISION', userId, 'Solicitud asignada a auditor');
  }

  /**
   * Aprobar solicitud
   */
  static async aprobar(id, id_auditor, userId) {
    await pool.execute(
      `UPDATE sist_empadronamiento_said
       SET id_auditor_resolucion = ?, estado = 'APROBADO', fecha_resolucion = NOW()
       WHERE id_empadronamiento = ?`,
      [id_auditor, id]
    );

    await this.updateEstado(id, 'APROBADO', userId, 'Solicitud aprobada');
  }

  /**
   * Rechazar solicitud
   */
  static async rechazar(id, id_auditor, motivo, userId) {
    await pool.execute(
      `UPDATE sist_empadronamiento_said
       SET id_auditor_resolucion = ?, estado = 'RECHAZADO',
           motivo_rechazo = ?, fecha_resolucion = NOW()
       WHERE id_empadronamiento = ?`,
      [id_auditor, motivo, id]
    );

    await this.updateEstado(id, 'RECHAZADO', userId, `Rechazada: ${motivo}`);
  }

  /**
   * Observar solicitud (requiere correcciones)
   */
  static async observar(id, observaciones, userId) {
    await pool.execute(
      `UPDATE sist_empadronamiento_said
       SET observaciones_auditor = ?, estado = 'OBSERVADO'
       WHERE id_empadronamiento = ?`,
      [observaciones, id]
    );

    await this.updateEstado(id, 'OBSERVADO', userId, `Observaciones: ${observaciones}`);
  }

  /**
   * Obtener historial de estados
   */
  static async getHistorial(id) {
    const [rows] = await pool.execute(
      `SELECT h.*,
              CONCAT(u.nombre, ' ', u.apellido) as usuario_nombre
       FROM sist_empadronamiento_historial_estados h
       LEFT JOIN sist_usuarios u ON h.id_usuario = u.id_usuario
       WHERE h.id_empadronamiento = ?
       ORDER BY h.fecha_cambio DESC`,
      [id]
    );

    return rows;
  }

  /**
   * Agregar familiar responsable
   */
  static async addFamiliar(id_paciente, familiarData) {
    const {
      apellido,
      nombre,
      vinculo,
      dni,
      direccion_completa,
      localidad,
      telefono_1,
      telefono_2,
      email,
      principal
    } = familiarData;

    const [result] = await pool.execute(
      `INSERT INTO sist_paciente_familiar_responsable
       (id_paciente, apellido, nombre, vinculo, dni, direccion_completa,
        localidad, telefono_1, telefono_2, email, principal)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_paciente,
        apellido,
        nombre,
        vinculo,
        dni,
        direccion_completa,
        localidad,
        telefono_1,
        telefono_2,
        email,
        principal
      ]
    );

    return result.insertId;
  }

  /**
   * Estadísticas de solicitudes
   */
  static async getEstadisticas(id_obra_social = null) {
    let query = `
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN estado = 'BORRADOR' THEN 1 ELSE 0 END) as borrador,
        SUM(CASE WHEN estado = 'ENVIADO' THEN 1 ELSE 0 END) as enviado,
        SUM(CASE WHEN estado = 'EN_REVISION' THEN 1 ELSE 0 END) as en_revision,
        SUM(CASE WHEN estado = 'OBSERVADO' THEN 1 ELSE 0 END) as observado,
        SUM(CASE WHEN estado = 'APROBADO' THEN 1 ELSE 0 END) as aprobado,
        SUM(CASE WHEN estado = 'RECHAZADO' THEN 1 ELSE 0 END) as rechazado
      FROM sist_empadronamiento_said
      WHERE activo = 1
    `;

    const params = [];

    if (id_obra_social) {
      query += ` AND id_obra_social = ?`;
      params.push(id_obra_social);
    }

    const [rows] = await pool.execute(query, params);
    return rows[0];
  }
}

export default Empadronamiento;
