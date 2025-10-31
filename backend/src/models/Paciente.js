import { query } from '../config/database.js';

class Paciente {
  /**
   * Buscar paciente por DNI
   */
  static async findByDNI(dni, idObraSocial = null) {
    const params = [dni];
    let whereClause = 'WHERE p.dni = ?';

    if (idObraSocial) {
      whereClause += ' AND p.idobrasocial = ?';
      params.push(idObraSocial);
    }

    const sql = `
      SELECT
        p.id,
        p.dni,
        p.cuil,
        p.apellido,
        p.nombre,
        p.sexo,
        p.fecnac as fecha_nacimiento,
        TIMESTAMPDIFF(YEAR, p.fecnac, CURDATE()) as edad,
        p.calle,
        p.numero,
        p.piso,
        p.departamento,
        p.cpostal as codigo_postal,
        p.barrio,
        p.ciudad as localidad,
        p.municipio,
        p.provincia,
        p.pais,
        p.email,
        p.telefono,
        p.paistelef,
        p.idobrasocial as id_obra_social,
        p.numeroafiliado as numero_afiliado,
        p.nromatriculadoc as numero_matricula,
        os.sigla as obra_social_sigla,
        os.descripcion as obra_social_nombre
      FROM rec_paciente p
      LEFT JOIN rec_obrasoc os ON p.idobrasocial = os.id
      ${whereClause}
      LIMIT 1
    `;

    const rows = await query(sql, params);

    if (rows.length === 0) {
      return null;
    }

    const paciente = rows[0];

    // Construir dirección completa
    const direccionParts = [];
    if (paciente.calle) direccionParts.push(paciente.calle);
    if (paciente.numero) direccionParts.push(paciente.numero);
    if (paciente.piso) direccionParts.push(`Piso ${paciente.piso}`);
    if (paciente.departamento) direccionParts.push(`Dto ${paciente.departamento}`);
    if (paciente.barrio) direccionParts.push(`- ${paciente.barrio}`);

    paciente.direccion_completa = direccionParts.join(' ');

    return paciente;
  }

  /**
   * Buscar pacientes por nombre o apellido
   */
  static async search(searchTerm, idObraSocial = null, limit = 10) {
    const params = [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`];
    let whereClause = 'WHERE (p.apellido LIKE ? OR p.nombre LIKE ? OR p.numeroafiliado LIKE ?)';

    if (idObraSocial) {
      whereClause += ' AND p.idobrasocial = ?';
      params.push(idObraSocial);
    }

    params.push(limit);

    const sql = `
      SELECT
        p.id,
        p.dni,
        p.apellido,
        p.nombre,
        p.fecnac as fecha_nacimiento,
        TIMESTAMPDIFF(YEAR, p.fecnac, CURDATE()) as edad,
        p.ciudad as localidad,
        p.numeroafiliado as numero_afiliado,
        os.sigla as obra_social_sigla
      FROM rec_paciente p
      LEFT JOIN rec_obrasoc os ON p.idobrasocial = os.id
      ${whereClause}
      ORDER BY p.apellido, p.nombre
      LIMIT ?
    `;

    return await query(sql, params);
  }

  /**
   * Crear nuevo paciente
   */
  static async create(pacienteData) {
    const sql = `
      INSERT INTO rec_paciente (
        dni, cuil, apellido, nombre, sexo, fecnac,
        calle, numero, piso, departamento, cpostal, barrio,
        ciudad, municipio, provincia, pais,
        email, telefono, paistelef,
        idobrasocial, numeroafiliado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      pacienteData.dni,
      pacienteData.cuil || null,
      pacienteData.apellido,
      pacienteData.nombre,
      pacienteData.sexo,
      pacienteData.fecha_nacimiento || null,
      pacienteData.calle || null,
      pacienteData.numero || null,
      pacienteData.piso || null,
      pacienteData.departamento || null,
      pacienteData.codigo_postal || null,
      pacienteData.barrio || null,
      pacienteData.ciudad || null,
      pacienteData.municipio || null,
      pacienteData.provincia || null,
      pacienteData.pais || null,
      pacienteData.email || null,
      pacienteData.telefono || null,
      pacienteData.paistelef || '54',
      pacienteData.id_obra_social,
      pacienteData.numero_afiliado || null,
    ];

    const result = await query(sql, params);

    return await Paciente.findByDNI(pacienteData.dni, pacienteData.id_obra_social);
  }

  /**
   * Actualizar paciente
   */
  static async update(id, pacienteData) {
    const sql = `
      UPDATE rec_paciente SET
        cuil = ?, apellido = ?, nombre = ?, sexo = ?, fecnac = ?,
        calle = ?, numero = ?, piso = ?, departamento = ?, cpostal = ?, barrio = ?,
        ciudad = ?, municipio = ?, provincia = ?, pais = ?,
        email = ?, telefono = ?, paistelef = ?,
        numeroafiliado = ?
      WHERE id = ?
    `;

    const params = [
      pacienteData.cuil || null,
      pacienteData.apellido,
      pacienteData.nombre,
      pacienteData.sexo,
      pacienteData.fecha_nacimiento || null,
      pacienteData.calle || null,
      pacienteData.numero || null,
      pacienteData.piso || null,
      pacienteData.departamento || null,
      pacienteData.codigo_postal || null,
      pacienteData.barrio || null,
      pacienteData.ciudad || null,
      pacienteData.municipio || null,
      pacienteData.provincia || null,
      pacienteData.pais || null,
      pacienteData.email || null,
      pacienteData.telefono || null,
      pacienteData.paistelef || '54',
      pacienteData.numero_afiliado || null,
      id,
    ];

    await query(sql, params);

    // Retornar paciente actualizado
    const updated = await query('SELECT dni, idobrasocial FROM rec_paciente WHERE id = ?', [id]);
    if (updated.length > 0) {
      return await Paciente.findByDNI(updated[0].dni, updated[0].idobrasocial);
    }

    return null;
  }
}

export default Paciente;
