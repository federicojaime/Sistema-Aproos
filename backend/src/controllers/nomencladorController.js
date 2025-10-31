/**
 * Controller para gestión del nomenclador de prestaciones SAID
 */

/**
 * Obtener todas las prestaciones con filtros
 */
export const getPrestaciones = async (req, res) => {
  try {
    const { search, activo, categoria, codigo } = req.query;

    const { query: dbQuery } = await import('../config/database.js');

    let query = `
      SELECT *
      FROM sist_nomenclador_prestaciones
      WHERE 1=1
    `;

    const params = [];

    if (activo !== undefined) {
      query += ` AND activo = ?`;
      params.push(activo === 'true' ? 1 : 0);
    }

    if (categoria) {
      query += ` AND categoria = ?`;
      params.push(categoria);
    }

    if (codigo) {
      query += ` AND codigo LIKE ?`;
      params.push(`%${codigo}%`);
    }

    if (search) {
      query += ` AND (codigo LIKE ? OR descripcion LIKE ?)`;
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam);
    }

    query += ` ORDER BY codigo ASC`;

    const prestaciones = await dbQuery(query, params);

    res.json({
      success: true,
      data: prestaciones,
    });
  } catch (error) {
    console.error('Error al obtener prestaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener prestaciones',
      error: error.message,
    });
  }
};

/**
 * Obtener una prestación por ID
 */
export const getPrestacionById = async (req, res) => {
  try {
    const { id } = req.params;

    const { query: dbQuery } = await import('../config/database.js');

    const prestaciones = await dbQuery(
      'SELECT * FROM sist_nomenclador_prestaciones WHERE id_prestacion = ?',
      [id]
    );

    if (prestaciones.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Prestación no encontrada',
      });
    }

    res.json({
      success: true,
      data: prestaciones[0],
    });
  } catch (error) {
    console.error('Error al obtener prestación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener prestación',
      error: error.message,
    });
  }
};

/**
 * Crear nueva prestación
 */
export const createPrestacion = async (req, res) => {
  try {
    const {
      codigo,
      descripcion,
      nomenclador_apross,
      valor,
      carencia_meses,
      edad_desde,
      edad_hasta,
      requiere_auditoria_previa,
      tope_mes,
      tope_mes_accion,
      tope_anual,
      tope_anual_accion,
      tope_vida,
      categoria,
      por_evento,
      ambulatorio_internacion,
      codigos_incompatibles,
      exclusiones_meses,
      estado_incompatibilidad,
      observaciones,
    } = req.body;

    // Validar campos requeridos
    if (!codigo || !descripcion || valor === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos requeridos: codigo, descripcion, valor',
      });
    }

    const { query: dbQuery } = await import('../config/database.js');

    // Verificar si el código ya existe
    const existente = await dbQuery(
      'SELECT id_prestacion FROM sist_nomenclador_prestaciones WHERE codigo = ?',
      [codigo]
    );

    if (existente.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'El código de prestación ya existe',
      });
    }

    // Insertar - Convertir undefined a null
    const result = await dbQuery(
      `INSERT INTO sist_nomenclador_prestaciones (
        codigo, descripcion, nomenclador_apross, valor,
        carencia_meses, edad_desde, edad_hasta, requiere_auditoria_previa,
        tope_mes, tope_mes_accion, tope_anual, tope_anual_accion, tope_vida,
        categoria, por_evento, ambulatorio_internacion,
        codigos_incompatibles, exclusiones_meses, estado_incompatibilidad,
        observaciones, modificado_por
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        codigo,
        descripcion,
        nomenclador_apross ?? null,
        valor,
        carencia_meses ?? 0,
        edad_desde ?? 0,
        edad_hasta ?? 999,
        requiere_auditoria_previa ?? 'NO',
        tope_mes ?? null,
        tope_mes_accion ?? 'RECHAZA',
        tope_anual ?? null,
        tope_anual_accion ?? 'RECHAZA',
        tope_vida ?? null,
        categoria ?? 'A',
        por_evento ?? 1,
        ambulatorio_internacion ?? 'A',
        codigos_incompatibles ?? null,
        exclusiones_meses ?? null,
        estado_incompatibilidad ?? 'RECHAZA',
        observaciones ?? null,
        req.user.id,
      ]
    );

    // Obtener la prestación creada
    const nuevaPrestacion = await dbQuery(
      'SELECT * FROM sist_nomenclador_prestaciones WHERE id_prestacion = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Prestación creada exitosamente',
      data: nuevaPrestacion[0],
    });
  } catch (error) {
    console.error('Error al crear prestación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear prestación',
      error: error.message,
    });
  }
};

/**
 * Actualizar prestación
 */
export const updatePrestacion = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      descripcion,
      nomenclador_apross,
      valor,
      carencia_meses,
      edad_desde,
      edad_hasta,
      requiere_auditoria_previa,
      tope_mes,
      tope_mes_accion,
      tope_anual,
      tope_anual_accion,
      tope_vida,
      categoria,
      por_evento,
      ambulatorio_internacion,
      codigos_incompatibles,
      exclusiones_meses,
      estado_incompatibilidad,
      observaciones,
      activo,
    } = req.body;

    const { query: dbQuery } = await import('../config/database.js');

    // Verificar que existe
    const existe = await dbQuery(
      'SELECT id_prestacion FROM sist_nomenclador_prestaciones WHERE id_prestacion = ?',
      [id]
    );

    if (existe.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Prestación no encontrada',
      });
    }

    // Actualizar - Convertir undefined a null
    await dbQuery(
      `UPDATE sist_nomenclador_prestaciones SET
        descripcion = ?, nomenclador_apross = ?, valor = ?,
        carencia_meses = ?, edad_desde = ?, edad_hasta = ?,
        requiere_auditoria_previa = ?, tope_mes = ?, tope_mes_accion = ?,
        tope_anual = ?, tope_anual_accion = ?, tope_vida = ?,
        categoria = ?, por_evento = ?, ambulatorio_internacion = ?,
        codigos_incompatibles = ?, exclusiones_meses = ?,
        estado_incompatibilidad = ?, observaciones = ?, activo = ?,
        modificado_por = ?
      WHERE id_prestacion = ?`,
      [
        descripcion ?? null,
        nomenclador_apross ?? null,
        valor ?? null,
        carencia_meses ?? null,
        edad_desde ?? null,
        edad_hasta ?? null,
        requiere_auditoria_previa ?? null,
        tope_mes ?? null,
        tope_mes_accion ?? null,
        tope_anual ?? null,
        tope_anual_accion ?? null,
        tope_vida ?? null,
        categoria ?? null,
        por_evento ?? null,
        ambulatorio_internacion ?? null,
        codigos_incompatibles ?? null,
        exclusiones_meses ?? null,
        estado_incompatibilidad ?? null,
        observaciones ?? null,
        activo ?? 1,
        req.user.id,
        id,
      ]
    );

    // Obtener la prestación actualizada
    const prestacionActualizada = await dbQuery(
      'SELECT * FROM sist_nomenclador_prestaciones WHERE id_prestacion = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Prestación actualizada exitosamente',
      data: prestacionActualizada[0],
    });
  } catch (error) {
    console.error('Error al actualizar prestación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar prestación',
      error: error.message,
    });
  }
};

/**
 * Eliminar (desactivar) prestación
 */
export const deletePrestacion = async (req, res) => {
  try {
    const { id } = req.params;

    const { query: dbQuery } = await import('../config/database.js');

    // Verificar que existe
    const existe = await dbQuery(
      'SELECT id_prestacion FROM sist_nomenclador_prestaciones WHERE id_prestacion = ?',
      [id]
    );

    if (existe.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Prestación no encontrada',
      });
    }

    // Desactivar (soft delete)
    await dbQuery(
      'UPDATE sist_nomenclador_prestaciones SET activo = 0, modificado_por = ? WHERE id_prestacion = ?',
      [req.user.id, id]
    );

    res.json({
      success: true,
      message: 'Prestación desactivada exitosamente',
    });
  } catch (error) {
    console.error('Error al eliminar prestación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar prestación',
      error: error.message,
    });
  }
};

/**
 * Obtener estadísticas del nomenclador
 */
export const getEstadisticas = async (req, res) => {
  try {
    const { query: dbQuery } = await import('../config/database.js');

    const [stats] = await dbQuery(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN activo = 1 THEN 1 ELSE 0 END) as activas,
        SUM(CASE WHEN activo = 0 THEN 1 ELSE 0 END) as inactivas,
        COUNT(DISTINCT categoria) as categorias,
        AVG(valor) as valor_promedio,
        MIN(valor) as valor_minimo,
        MAX(valor) as valor_maximo
      FROM sist_nomenclador_prestaciones
    `);

    res.json({
      success: true,
      data: stats,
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
