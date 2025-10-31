import { query } from '../config/database.js';

class SolicitudSAID {
  /**
   * Generar número de solicitud único
   */
  static async generarNumeroSolicitud() {
    const year = new Date().getFullYear();
    const result = await query(
      'SELECT COUNT(*) as total FROM sist_solicitudes_said WHERE YEAR(fecha_creacion) = ?',
      [year]
    );
    const numero = (result[0].total + 1).toString().padStart(6, '0');
    return `SAID-${year}-${numero}`;
  }

  /**
   * Crear nueva solicitud
   */
  static async create(solicitudData, userId, idObraSocial) {
    const numeroSolicitud = await this.generarNumeroSolicitud();

    const sql = `
      INSERT INTO sist_solicitudes_said (
        numero_solicitud,
        id_paciente, dni_afiliado, numero_afiliado, apellido_afiliado, nombre_afiliado,
        fecha_nacimiento, edad, direccion_domicilio, localidad,
        telefono_contacto_1, telefono_contacto_2, email,
        familiar_apellido, familiar_nombre, familiar_vinculo,
        familiar_direccion, familiar_localidad, familiar_telefono_1, familiar_telefono_2, familiar_email,
        cud_numero, cud_fecha_vencimiento, cud_plazo_validez, orientacion_prestacional,
        id_obra_social, creado_por
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      numeroSolicitud,
      solicitudData.id_paciente, // Requerido
      solicitudData.dni_afiliado || null,
      solicitudData.numero_afiliado || null,
      solicitudData.apellido_afiliado || null,
      solicitudData.nombre_afiliado || null,
      solicitudData.fecha_nacimiento ?? null,
      solicitudData.edad ?? null,
      solicitudData.direccion_domicilio || null,
      solicitudData.localidad || null,
      solicitudData.telefono_contacto_1 || null,
      solicitudData.telefono_contacto_2 || null,
      solicitudData.email || null,
      solicitudData.familiar_apellido || null,
      solicitudData.familiar_nombre || null,
      solicitudData.familiar_vinculo || null,
      solicitudData.familiar_direccion || null,
      solicitudData.familiar_localidad || null,
      solicitudData.familiar_telefono_1 || null,
      solicitudData.familiar_telefono_2 || null,
      solicitudData.familiar_email || null,
      solicitudData.cud_numero ?? null,
      solicitudData.cud_fecha_vencimiento ?? null,
      solicitudData.cud_plazo_validez || null,
      solicitudData.orientacion_prestacional || null,
      idObraSocial,
      userId,
    ];

    const result = await query(sql, params);
    return { id: result.insertId, numero_solicitud: numeroSolicitud };
  }

  /**
   * Agregar prestador DII
   */
  static async addPrestadorDII(idSolicitud, prestadorData) {
    const sql = `
      INSERT INTO sist_solicitudes_prestadores_dii (
        id_solicitud, razon_social, cuit, direccion, localidad,
        responsable_nombre, telefono, email, fecha_inicio_prestacion
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      idSolicitud,
      prestadorData.razon_social || null,
      prestadorData.cuit || null,
      prestadorData.direccion || null,
      prestadorData.localidad || null,
      prestadorData.responsable_nombre || null,
      prestadorData.telefono || null,
      prestadorData.email || null,
      prestadorData.fecha_inicio_prestacion || null,
    ];

    const result = await query(sql, params);
    return result.insertId;
  }

  /**
   * Agregar prestador DIS
   */
  static async addPrestadorDIS(idSolicitud, prestadorData) {
    const sql = `
      INSERT INTO sist_solicitudes_prestadores_dis (
        id_solicitud, razon_social, cuit, direccion_atencion, localidad,
        telefono_1, telefono_2, email, fecha_inicio_prestacion
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      idSolicitud,
      prestadorData.razon_social,
      prestadorData.cuit,
      prestadorData.direccion_atencion ?? null,
      prestadorData.localidad ?? null,
      prestadorData.telefono_1 ?? null,
      prestadorData.telefono_2 ?? null,
      prestadorData.email ?? null,
      prestadorData.fecha_inicio_prestacion ?? null,
    ];

    const result = await query(sql, params);
    return result.insertId;
  }

  /**
   * Agregar prestador TRD
   */
  static async addPrestadorTRD(idSolicitud, prestadorData) {
    const sql = `
      INSERT INTO sist_solicitudes_prestadores_trd (
        id_solicitud, razon_social, cuit, fecha_venc_rugepresa, cantidad_vehiculos,
        direccion, localidad, telefono_1, telefono_2, email, fecha_inicio_prestacion
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      idSolicitud,
      prestadorData.razon_social,
      prestadorData.cuit,
      prestadorData.fecha_venc_rugepresa ?? null,
      prestadorData.cantidad_vehiculos ?? null,
      prestadorData.direccion ?? null,
      prestadorData.localidad ?? null,
      prestadorData.telefono_1 ?? null,
      prestadorData.telefono_2 ?? null,
      prestadorData.email ?? null,
      prestadorData.fecha_inicio_prestacion ?? null,
    ];

    const result = await query(sql, params);
    return result.insertId;
  }

  /**
   * Agregar ruta de transporte
   */
  static async addRutaTransporte(idPrestadorTRD, rutaData) {
    const sql = `
      INSERT INTO sist_solicitudes_rutas_transporte (
        id_prestador_trd, domicilio_afiliado, domicilio_prestacion, nombre_institucion,
        dias_semana, horarios, dependencia, cantidad_km, cantidad_km_autorizados
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      idPrestadorTRD,
      rutaData.domicilio_afiliado ?? null,
      rutaData.domicilio_prestacion ?? null,
      rutaData.nombre_institucion ?? null,
      rutaData.dias_semana ?? null,
      rutaData.horarios ?? null,
      rutaData.dependencia ?? null,
      rutaData.cantidad_km ?? null,
      rutaData.cantidad_km_autorizados ?? null,
    ];

    const result = await query(sql, params);
    return result.insertId;
  }

  /**
   * Agregar prestación solicitada
   */
  static async addPrestacion(idSolicitud, prestacionData) {
    const sql = `
      INSERT INTO sist_solicitudes_prestaciones (
        id_solicitud, tipo_prestador, id_prestador_referencia,
        id_prestacion, codigo_prestacion, descripcion_prestacion, valor_unitario,
        mes_inicio, frecuencia_mensual
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      idSolicitud,
      prestacionData.tipo_prestador,
      prestacionData.id_prestador_referencia ?? null,
      prestacionData.id_prestacion,
      prestacionData.codigo_prestacion,
      prestacionData.descripcion_prestacion ?? null,
      prestacionData.valor_unitario ?? null,
      prestacionData.mes_inicio ?? null,
      prestacionData.frecuencia_mensual ?? null,
    ];

    const result = await query(sql, params);
    return result.insertId;
  }

  /**
   * Obtener solicitud completa por ID
   */
  static async findById(id) {
    const solicitud = await query(
      `SELECT s.*,
              p.apellido as paciente_apellido, p.nombre as paciente_nombre,
              os.sigla as obra_social_sigla, os.descripcion as obra_social_nombre,
              u.username as creado_por_username,
              aud.username as auditor_username
       FROM sist_solicitudes_said s
       LEFT JOIN rec_paciente p ON s.id_paciente = p.id
       LEFT JOIN rec_obrasoc os ON s.id_obra_social = os.id
       LEFT JOIN sist_usuarios u ON s.creado_por = u.id_usuario
       LEFT JOIN sist_usuarios aud ON s.id_auditor = aud.id_usuario
       WHERE s.id_solicitud = ?`,
      [id]
    );

    if (solicitud.length === 0) return null;

    const data = solicitud[0];

    // Obtener prestadores DII
    data.prestadores_dii = await query(
      'SELECT * FROM sist_solicitudes_prestadores_dii WHERE id_solicitud = ?',
      [id]
    );

    // Obtener prestadores DIS
    data.prestadores_dis = await query(
      'SELECT * FROM sist_solicitudes_prestadores_dis WHERE id_solicitud = ?',
      [id]
    );

    // Obtener prestadores TRD con rutas
    const prestadoresTRD = await query(
      'SELECT * FROM sist_solicitudes_prestadores_trd WHERE id_solicitud = ?',
      [id]
    );

    for (const prestador of prestadoresTRD) {
      prestador.rutas = await query(
        'SELECT * FROM sist_solicitudes_rutas_transporte WHERE id_prestador_trd = ?',
        [prestador.id_prestador_trd]
      );
    }
    data.prestadores_trd = prestadoresTRD;

    // Obtener prestaciones
    data.prestaciones = await query(
      `SELECT sp.*, np.descripcion as nomenclador_descripcion, np.valor as nomenclador_valor
       FROM sist_solicitudes_prestaciones sp
       LEFT JOIN sist_nomenclador_prestaciones np ON sp.id_prestacion = np.id_prestacion
       WHERE sp.id_solicitud = ?
       ORDER BY sp.tipo_prestador, sp.id_solicitud_prestacion`,
      [id]
    );

    // Obtener archivos adjuntos
    data.archivos = await query(
      'SELECT * FROM sist_solicitudes_archivos WHERE id_solicitud = ?',
      [id]
    );

    // Obtener historial
    data.historial = await query(
      `SELECT h.*, u.username as usuario_username
       FROM sist_solicitudes_historial h
       LEFT JOIN sist_usuarios u ON h.realizado_por = u.id_usuario
       WHERE h.id_solicitud = ?
       ORDER BY h.fecha_cambio DESC`,
      [id]
    );

    return data;
  }

  /**
   * Listar solicitudes con filtros
   */
  static async list(filtros = {}) {
    let sql = `
      SELECT s.id_solicitud, s.numero_solicitud, s.apellido_afiliado, s.nombre_afiliado,
             s.dni_afiliado, s.cud_numero, s.estado, s.fecha_creacion, s.fecha_resolucion,
             os.sigla as obra_social_sigla,
             aud.username as auditor_username,
             (SELECT COUNT(*) FROM sist_solicitudes_prestaciones WHERE id_solicitud = s.id_solicitud) as cantidad_prestaciones
      FROM sist_solicitudes_said s
      LEFT JOIN rec_obrasoc os ON s.id_obra_social = os.id
      LEFT JOIN sist_usuarios aud ON s.id_auditor = aud.id_usuario
      WHERE 1=1
    `;

    const params = [];

    if (filtros.id_obra_social) {
      sql += ' AND s.id_obra_social = ?';
      params.push(filtros.id_obra_social);
    }

    if (filtros.estado) {
      sql += ' AND s.estado = ?';
      params.push(filtros.estado);
    }

    if (filtros.id_auditor) {
      sql += ' AND s.id_auditor = ?';
      params.push(filtros.id_auditor);
    }

    if (filtros.search) {
      sql += ' AND (s.numero_solicitud LIKE ? OR s.apellido_afiliado LIKE ? OR s.nombre_afiliado LIKE ? OR s.dni_afiliado LIKE ?)';
      const searchTerm = `%${filtros.search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    sql += ' ORDER BY s.fecha_creacion DESC';

    if (filtros.limit) {
      sql += ' LIMIT ?';
      params.push(parseInt(filtros.limit));
    }

    return await query(sql, params);
  }

  /**
   * Actualizar estado de solicitud
   */
  static async updateEstado(id, estado, userId, observaciones = null) {
    // Obtener estado anterior
    const solicitudAnterior = await query(
      'SELECT estado FROM sist_solicitudes_said WHERE id_solicitud = ?',
      [id]
    );

    if (solicitudAnterior.length === 0) {
      throw new Error('Solicitud no encontrada');
    }

    const estadoAnterior = solicitudAnterior[0].estado;

    // Actualizar estado
    await query(
      `UPDATE sist_solicitudes_said
       SET estado = ?, estado_fecha = CURRENT_TIMESTAMP, modificado_por = ?, fecha_modificacion = CURRENT_TIMESTAMP
       WHERE id_solicitud = ?`,
      [estado, userId, id]
    );

    // Registrar en historial
    await query(
      `INSERT INTO sist_solicitudes_historial (id_solicitud, estado_anterior, estado_nuevo, observaciones, realizado_por)
       VALUES (?, ?, ?, ?, ?)`,
      [id, estadoAnterior, estado, observaciones, userId]
    );

    return true;
  }

  /**
   * Asignar auditor
   */
  static async asignarAuditor(id, idAuditor, userId) {
    await query(
      `UPDATE sist_solicitudes_said
       SET id_auditor = ?, fecha_asignacion_auditor = CURRENT_TIMESTAMP,
           estado = 'EN_REVISION', modificado_por = ?, fecha_modificacion = CURRENT_TIMESTAMP
       WHERE id_solicitud = ?`,
      [idAuditor, userId, id]
    );

    // Registrar en historial
    await this.updateEstado(id, 'EN_REVISION', userId, `Asignado a auditor ID: ${idAuditor}`);

    return true;
  }

  /**
   * Aprobar solicitud
   */
  static async aprobar(id, userId, observaciones = null) {
    await query(
      `UPDATE sist_solicitudes_said
       SET estado = 'APROBADA', fecha_resolucion = CURRENT_TIMESTAMP,
           observaciones_auditor = ?, modificado_por = ?, fecha_modificacion = CURRENT_TIMESTAMP
       WHERE id_solicitud = ?`,
      [observaciones, userId, id]
    );

    await this.updateEstado(id, 'APROBADA', userId, observaciones);

    return true;
  }

  /**
   * Rechazar solicitud
   */
  static async rechazar(id, userId, motivo) {
    await query(
      `UPDATE sist_solicitudes_said
       SET estado = 'RECHAZADA', fecha_resolucion = CURRENT_TIMESTAMP,
           motivo_rechazo = ?, modificado_por = ?, fecha_modificacion = CURRENT_TIMESTAMP
       WHERE id_solicitud = ?`,
      [motivo, userId, id]
    );

    await this.updateEstado(id, 'RECHAZADA', userId, motivo);

    return true;
  }

  /**
   * Estadísticas de solicitudes
   */
  static async getEstadisticas(idObraSocial = null) {
    let whereClause = idObraSocial ? 'WHERE s.id_obra_social = ?' : '';
    const params = idObraSocial ? [idObraSocial] : [];

    // Estadísticas básicas
    const stats = await query(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN estado = 'PENDIENTE' THEN 1 ELSE 0 END) as pendientes,
        SUM(CASE WHEN estado = 'EN_REVISION' THEN 1 ELSE 0 END) as en_revision,
        SUM(CASE WHEN estado = 'APROBADA' THEN 1 ELSE 0 END) as aprobadas,
        SUM(CASE WHEN estado = 'RECHAZADA' THEN 1 ELSE 0 END) as rechazadas,
        SUM(CASE WHEN estado = 'OBSERVADA' THEN 1 ELSE 0 END) as observadas
       FROM sist_solicitudes_said s ${whereClause}`,
      params
    );

    // Total gastado en prestaciones de solicitudes aprobadas
    const totalGastado = await query(
      `SELECT COALESCE(SUM(sp.frecuencia_mensual * sp.valor_unitario), 0) as total_gastado
       FROM sist_solicitudes_said s
       LEFT JOIN sist_solicitudes_prestaciones sp ON s.id_solicitud = sp.id_solicitud
       WHERE s.estado = 'APROBADA' ${idObraSocial ? 'AND s.id_obra_social = ?' : ''}`,
      params
    );

    // Top 5 prestaciones más solicitadas
    const topPrestaciones = await query(
      `SELECT
        sp.codigo_prestacion as codigo,
        sp.descripcion_prestacion as descripcion,
        COUNT(DISTINCT sp.id_solicitud) as cantidad_solicitudes,
        SUM(sp.frecuencia_mensual) as total_unidades,
        COALESCE(SUM(sp.frecuencia_mensual * sp.valor_unitario), 0) as monto_total
       FROM sist_solicitudes_prestaciones sp
       INNER JOIN sist_solicitudes_said s ON sp.id_solicitud = s.id_solicitud
       ${whereClause}
       GROUP BY sp.codigo_prestacion, sp.descripcion_prestacion
       ORDER BY cantidad_solicitudes DESC, monto_total DESC
       LIMIT 5`,
      params
    );

    // Top 5 proveedores (prestadores)
    const topProveedoresQuery = `
      SELECT
        prestador_nombre,
        COUNT(DISTINCT s.id_solicitud) as cantidad_solicitudes
       FROM (
         SELECT pdii.id_solicitud, pdii.razon_social as prestador_nombre
         FROM sist_solicitudes_prestadores_dii pdii
         INNER JOIN sist_solicitudes_said s ON pdii.id_solicitud = s.id_solicitud
         ${whereClause}
         UNION ALL
         SELECT pdis.id_solicitud, pdis.razon_social as prestador_nombre
         FROM sist_solicitudes_prestadores_dis pdis
         INNER JOIN sist_solicitudes_said s ON pdis.id_solicitud = s.id_solicitud
         ${whereClause}
         UNION ALL
         SELECT ptrd.id_solicitud, ptrd.razon_social as prestador_nombre
         FROM sist_solicitudes_prestadores_trd ptrd
         INNER JOIN sist_solicitudes_said s ON ptrd.id_solicitud = s.id_solicitud
         ${whereClause}
       ) as prestadores
       INNER JOIN sist_solicitudes_said s ON prestadores.id_solicitud = s.id_solicitud
       GROUP BY prestador_nombre
       ORDER BY cantidad_solicitudes DESC
       LIMIT 5
    `;
    // El whereClause se repite 3 veces (una por cada UNION), entonces necesitamos 3 parámetros
    const topProveedoresParams = [...params, ...params, ...params];
    const topProveedores = await query(topProveedoresQuery, topProveedoresParams);

    return {
      ...stats[0],
      total_gastado: totalGastado[0]?.total_gastado || 0,
      top_prestaciones: topPrestaciones || [],
      top_proveedores: topProveedores || [],
    };
  }
}

export default SolicitudSAID;
