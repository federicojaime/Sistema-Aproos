import Usuario from '../models/Usuario.js';
import { generateTokens, verifyRefreshToken, generateAccessToken } from '../config/jwt.js';
import pool from '../config/database.js';

/**
 * Login de usuario
 */
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Verificar si el usuario está bloqueado
    const isBlocked = await Usuario.isBlocked(username);
    if (isBlocked) {
      return res.status(429).json({
        success: false,
        message: 'Usuario bloqueado temporalmente por múltiples intentos fallidos. Intente nuevamente en 30 minutos.'
      });
    }

    // Buscar usuario
    const user = await Usuario.findByUsername(username);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar password
    const isPasswordValid = await Usuario.comparePassword(password, user.password_hash);

    if (!isPasswordValid) {
      // Incrementar intentos fallidos
      await Usuario.incrementFailedAttempts(username);

      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Obtener permisos
    const permissions = await Usuario.getPermissions(user.id_usuario);

    // Obtener info adicional según rol
    let additionalInfo = {};

    console.log('🔍 Roles del usuario:', user.roles);
    if (user.roles.includes('PROVEEDOR') || user.roles.includes('PROVEEDOR_ADMIN')) {
      console.log('✅ Usuario es PROVEEDOR, obteniendo info...');
      const proveedorInfo = await Usuario.getProviderInfo(user.id_usuario);
      console.log('📦 Info del proveedor obtenida:', proveedorInfo);
      additionalInfo.proveedor = proveedorInfo;
    } else {
      console.log('❌ Usuario NO es PROVEEDOR');
    }

    if (user.roles.some(r => r.includes('AUDITOR'))) {
      additionalInfo.auditor = await Usuario.getAuditorInfo(user.id_usuario);
    }

    console.log('📤 additionalInfo final:', additionalInfo);

    // Generar tokens
    const tokens = generateTokens(user);

    // Guardar sesión en BD
    await pool.execute(
      `INSERT INTO sist_sesiones (id_usuario, token, refresh_token, ip_address, user_agent, fecha_expiracion)
       VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 24 HOUR))`,
      [
        user.id_usuario,
        tokens.accessToken,
        tokens.refreshToken,
        req.ip,
        req.get('user-agent') || ''
      ]
    );

    // Actualizar último login
    await Usuario.updateLastLogin(user.id_usuario);

    // Preparar respuesta
    const userData = {
      id_usuario: user.id_usuario,
      id: user.id_usuario, // Para compatibilidad
      username: user.username,
      email: user.email,
      nombre: user.nombre,
      apellido: user.apellido,
      dni: user.dni,
      telefono: user.telefono,
      activo: user.activo,
      intentos_login_fallidos: user.intentos_login_fallidos,
      fecha_alta: user.fecha_alta,
      id_obra_social: user.id_obra_social,
      obra_social: user.obra_social_sigla || null,
      obra_social_nombre: user.obra_social_nombre,
      roles: user.roles,
      permissions: permissions.map(p => p.codigo),
      ultimo_login: user.ultimo_login,
      email_verificado: user.email_verificado,
      ...additionalInfo
    };

    console.log('📤 userData.proveedor:', userData.proveedor);

    // Respuesta
    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        user: userData,
        tokens
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión',
      error: error.message
    });
  }
};

/**
 * Refresh token
 */
export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token requerido'
      });
    }

    // Verificar refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Verificar que el refresh token existe en la BD y está activo
    const [sessions] = await pool.execute(
      `SELECT * FROM sist_sesiones
       WHERE refresh_token = ? AND id_usuario = ? AND activo = 1`,
      [refreshToken, decoded.id]
    );

    if (sessions.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token inválido'
      });
    }

    // Obtener usuario
    const user = await Usuario.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Generar nuevo access token
    const newAccessToken = generateAccessToken({
      id: user.id_usuario,
      username: user.username,
      email: user.email,
      id_obra_social: user.id_obra_social,
      roles: user.roles
    });

    res.json({
      success: true,
      message: 'Token actualizado',
      data: {
        accessToken: newAccessToken
      }
    });
  } catch (error) {
    console.error('Error en refresh token:', error);
    res.status(401).json({
      success: false,
      message: 'Error al actualizar token',
      error: error.message
    });
  }
};

/**
 * Logout
 */
export const logout = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);

      // Marcar sesión como inactiva
      await pool.execute(
        `UPDATE sist_sesiones SET activo = 0 WHERE token = ?`,
        [token]
      );
    }

    res.json({
      success: true,
      message: 'Logout exitoso'
    });
  } catch (error) {
    console.error('Error en logout:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cerrar sesión',
      error: error.message
    });
  }
};

/**
 * Obtener información del usuario autenticado
 */
export const me = async (req, res) => {
  try {
    const user = await Usuario.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    const permissions = await Usuario.getPermissions(user.id_usuario);

    // Info adicional según rol
    let additionalInfo = {};

    if (user.roles.includes('PROVEEDOR') || user.roles.includes('PROVEEDOR_ADMIN')) {
      additionalInfo.proveedor = await Usuario.getProviderInfo(user.id_usuario);
    }

    if (user.roles.some(r => r.includes('AUDITOR'))) {
      additionalInfo.auditor = await Usuario.getAuditorInfo(user.id_usuario);
    }

    res.json({
      success: true,
      data: {
        id_usuario: user.id_usuario,
        id: user.id_usuario, // Para compatibilidad
        username: user.username,
        email: user.email,
        nombre: user.nombre,
        apellido: user.apellido,
        dni: user.dni,
        telefono: user.telefono,
        activo: user.activo,
        intentos_login_fallidos: user.intentos_login_fallidos,
        fecha_alta: user.fecha_alta,
        id_obra_social: user.id_obra_social,
        obra_social: user.obra_social_sigla,
        obra_social_nombre: user.obra_social_nombre,
        roles: user.roles,
        permissions: permissions.map(p => p.codigo), // Solo códigos
        ultimo_login: user.ultimo_login,
        email_verificado: user.email_verificado,
        ...additionalInfo
      }
    });
  } catch (error) {
    console.error('Error en me:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener información del usuario',
      error: error.message
    });
  }
};
