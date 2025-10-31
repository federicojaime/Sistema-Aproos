import pool from '../config/database.js';
import bcrypt from 'bcrypt';

class Usuario {
  /**
   * Buscar usuario por username
   */
  static async findByUsername(username) {
    const [rows] = await pool.execute(
      `SELECT u.*,
              GROUP_CONCAT(r.nombre) as roles,
              GROUP_CONCAT(r.id_rol) as role_ids,
              os.sigla as obra_social_sigla,
              os.descripcion as obra_social_nombre
       FROM sist_usuarios u
       LEFT JOIN sist_usuario_roles ur ON u.id_usuario = ur.id_usuario
       LEFT JOIN sist_roles r ON ur.id_rol = r.id_rol
       LEFT JOIN rec_obrasoc os ON u.id_obra_social = os.id
       WHERE u.username = ? AND u.activo = 1
       GROUP BY u.id_usuario`,
      [username]
    );

    if (rows.length === 0) return null;

    const user = rows[0];
    user.roles = user.roles ? user.roles.split(',') : [];
    user.role_ids = user.role_ids ? user.role_ids.split(',').map(Number) : [];

    return user;
  }

  /**
   * Buscar usuario por email
   */
  static async findByEmail(email) {
    const [rows] = await pool.execute(
      `SELECT u.*,
              GROUP_CONCAT(r.nombre) as roles,
              GROUP_CONCAT(r.id_rol) as role_ids,
              os.sigla as obra_social_sigla,
              os.descripcion as obra_social_nombre
       FROM sist_usuarios u
       LEFT JOIN sist_usuario_roles ur ON u.id_usuario = ur.id_usuario
       LEFT JOIN sist_roles r ON ur.id_rol = r.id_rol
       LEFT JOIN rec_obrasoc os ON u.id_obra_social = os.id
       WHERE u.email = ? AND u.activo = 1
       GROUP BY u.id_usuario`,
      [email]
    );

    if (rows.length === 0) return null;

    const user = rows[0];
    user.roles = user.roles ? user.roles.split(',') : [];
    user.role_ids = user.role_ids ? user.role_ids.split(',').map(Number) : [];

    return user;
  }

  /**
   * Buscar usuario por ID
   */
  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT u.*,
              GROUP_CONCAT(r.nombre) as roles,
              GROUP_CONCAT(r.id_rol) as role_ids,
              os.sigla as obra_social_sigla,
              os.descripcion as obra_social_nombre
       FROM sist_usuarios u
       LEFT JOIN sist_usuario_roles ur ON u.id_usuario = ur.id_usuario
       LEFT JOIN sist_roles r ON ur.id_rol = r.id_rol
       LEFT JOIN rec_obrasoc os ON u.id_obra_social = os.id
       WHERE u.id_usuario = ? AND u.activo = 1
       GROUP BY u.id_usuario`,
      [id]
    );

    if (rows.length === 0) return null;

    const user = rows[0];
    user.roles = user.roles ? user.roles.split(',') : [];
    user.role_ids = user.role_ids ? user.role_ids.split(',').map(Number) : [];

    return user;
  }

  /**
   * Obtener permisos de un usuario
   */
  static async getPermissions(userId) {
    const [rows] = await pool.execute(
      `SELECT DISTINCT p.codigo, p.nombre, p.modulo
       FROM sist_permisos p
       INNER JOIN sist_rol_permisos rp ON p.id_permiso = rp.id_permiso
       INNER JOIN sist_usuario_roles ur ON rp.id_rol = ur.id_rol
       WHERE ur.id_usuario = ? AND p.activo = 1`,
      [userId]
    );

    return rows;
  }

  /**
   * Verificar si el usuario tiene un permiso específico
   */
  static async hasPermission(userId, permissionCode) {
    const [rows] = await pool.execute(
      `SELECT COUNT(*) as count
       FROM sist_permisos p
       INNER JOIN sist_rol_permisos rp ON p.id_permiso = rp.id_permiso
       INNER JOIN sist_usuario_roles ur ON rp.id_rol = ur.id_rol
       WHERE ur.id_usuario = ? AND p.codigo = ? AND p.activo = 1`,
      [userId, permissionCode]
    );

    return rows[0].count > 0;
  }

  /**
   * Crear nuevo usuario
   */
  static async create(userData) {
    const {
      id_obra_social,
      username,
      email,
      password,
      nombre,
      apellido,
      dni,
      telefono,
      creado_por
    } = userData;

    // Hash del password
    const password_hash = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      `INSERT INTO sist_usuarios
       (id_obra_social, username, email, password_hash, nombre, apellido, dni, telefono, creado_por)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id_obra_social, username, email, password_hash, nombre, apellido, dni, telefono, creado_por]
    );

    return result.insertId;
  }

  /**
   * Actualizar último login
   */
  static async updateLastLogin(userId) {
    await pool.execute(
      `UPDATE sist_usuarios
       SET ultimo_login = NOW(), intentos_login_fallidos = 0
       WHERE id_usuario = ?`,
      [userId]
    );
  }

  /**
   * Incrementar intentos fallidos de login
   */
  static async incrementFailedAttempts(username) {
    const [result] = await pool.execute(
      `UPDATE sist_usuarios
       SET intentos_login_fallidos = intentos_login_fallidos + 1,
           fecha_bloqueo = IF(intentos_login_fallidos >= 4, NOW(), fecha_bloqueo)
       WHERE username = ?`,
      [username]
    );

    return result.affectedRows > 0;
  }

  /**
   * Verificar si un usuario está bloqueado
   */
  static async isBlocked(username) {
    const [rows] = await pool.execute(
      `SELECT fecha_bloqueo, intentos_login_fallidos
       FROM sist_usuarios
       WHERE username = ?`,
      [username]
    );

    if (rows.length === 0) return false;

    const user = rows[0];

    // Si tiene más de 5 intentos y fue bloqueado hace menos de 30 minutos
    if (user.intentos_login_fallidos >= 5 && user.fecha_bloqueo) {
      const now = new Date();
      const blockedDate = new Date(user.fecha_bloqueo);
      const diffMinutes = (now - blockedDate) / 1000 / 60;

      return diffMinutes < 30; // Bloqueado por 30 minutos
    }

    return false;
  }

  /**
   * Comparar password
   */
  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * Obtener todos los usuarios con filtros
   */
  static async getAll(filters = {}) {
    let query = `
      SELECT u.id_usuario, u.username, u.email, u.nombre, u.apellido,
             u.dni, u.telefono, u.activo, u.email_verificado, u.ultimo_login,
             u.fecha_alta, os.sigla as obra_social,
             GROUP_CONCAT(r.nombre) as roles
      FROM sist_usuarios u
      LEFT JOIN rec_obrasoc os ON u.id_obra_social = os.id
      LEFT JOIN sist_usuario_roles ur ON u.id_usuario = ur.id_usuario
      LEFT JOIN sist_roles r ON ur.id_rol = r.id_rol
      WHERE 1=1
    `;

    const params = [];

    if (filters.id_obra_social) {
      query += ` AND u.id_obra_social = ?`;
      params.push(filters.id_obra_social);
    }

    if (filters.activo !== undefined) {
      query += ` AND u.activo = ?`;
      params.push(filters.activo);
    }

    if (filters.search) {
      query += ` AND (u.nombre LIKE ? OR u.apellido LIKE ? OR u.email LIKE ? OR u.username LIKE ?)`;
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    query += ` GROUP BY u.id_usuario ORDER BY u.fecha_alta DESC`;

    const [rows] = await pool.execute(query, params);

    return rows.map(row => ({
      ...row,
      roles: row.roles ? row.roles.split(',') : []
    }));
  }

  /**
   * Asignar rol a usuario
   */
  static async assignRole(userId, roleId, assignedBy) {
    await pool.execute(
      `INSERT IGNORE INTO sist_usuario_roles (id_usuario, id_rol, asignado_por)
       VALUES (?, ?, ?)`,
      [userId, roleId, assignedBy]
    );
  }

  /**
   * Remover rol de usuario
   */
  static async removeRole(userId, roleId) {
    await pool.execute(
      `DELETE FROM sist_usuario_roles
       WHERE id_usuario = ? AND id_rol = ?`,
      [userId, roleId]
    );
  }

  /**
   * Obtener información de proveedor si existe
   */
  static async getProviderInfo(userId) {
    const [rows] = await pool.execute(
      `SELECT * FROM sist_proveedores WHERE id_usuario = ?`,
      [userId]
    );

    if (rows.length === 0) {
      return null;
    }

    const proveedorInfo = rows[0];

    // Obtener información de prestador en las 3 categorías
    const [prestadorDII] = await pool.execute(
      `SELECT * FROM sist_proveedores_prestador_dii WHERE id_usuario = ?`,
      [userId]
    );

    const [prestadorDIS] = await pool.execute(
      `SELECT * FROM sist_proveedores_prestador_dis WHERE id_usuario = ?`,
      [userId]
    );

    const [prestadorTRD] = await pool.execute(
      `SELECT * FROM sist_proveedores_prestador_trd WHERE id_usuario = ?`,
      [userId]
    );

    return {
      ...proveedorInfo,
      prestador_dii: prestadorDII.length > 0 ? prestadorDII[0] : null,
      prestador_dis: prestadorDIS.length > 0 ? prestadorDIS[0] : null,
      prestador_trd: prestadorTRD.length > 0 ? prestadorTRD[0] : null,
    };
  }

  /**
   * Obtener información de auditor si existe
   */
  static async getAuditorInfo(userId) {
    const [rows] = await pool.execute(
      `SELECT * FROM sist_auditores WHERE id_usuario = ?`,
      [userId]
    );

    return rows.length > 0 ? rows[0] : null;
  }
}

export default Usuario;
