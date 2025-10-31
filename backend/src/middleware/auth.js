import { verifyAccessToken } from '../config/jwt.js';
import Usuario from '../models/Usuario.js';

/**
 * Middleware para verificar autenticación
 */
export const authenticate = async (req, res, next) => {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No se proporcionó token de autenticación'
      });
    }

    const token = authHeader.substring(7); // Remover 'Bearer '

    // Verificar token
    const decoded = verifyAccessToken(token);

    // Obtener usuario actualizado de la BD
    const user = await Usuario.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado o inactivo'
      });
    }

    // Agregar usuario a la request
    req.user = {
      id: user.id_usuario,
      username: user.username,
      email: user.email,
      nombre: user.nombre,
      apellido: user.apellido,
      id_obra_social: user.id_obra_social,
      roles: user.roles,
      role_ids: user.role_ids
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido o expirado',
      error: error.message
    });
  }
};

/**
 * Middleware opcional de autenticación (no falla si no hay token)
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyAccessToken(token);
      const user = await Usuario.findById(decoded.id);

      if (user) {
        req.user = {
          id: user.id_usuario,
          username: user.username,
          email: user.email,
          nombre: user.nombre,
          apellido: user.apellido,
          id_obra_social: user.id_obra_social,
          roles: user.roles,
          role_ids: user.role_ids
        };
      }
    }

    next();
  } catch (error) {
    // No fallar, continuar sin usuario
    next();
  }
};

/**
 * Middleware para verificar permisos
 */
export const checkPermission = (permissionCode) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuario no autenticado'
        });
      }

      // Obtener permisos del usuario
      const userPermissions = await Usuario.getPermissions(req.user.id);
      const hasPermission = userPermissions.some(p => p.codigo === permissionCode);

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: 'No tiene permisos para realizar esta acción'
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error al verificar permisos',
        error: error.message
      });
    }
  };
};

/**
 * Middleware para verificar roles específicos
 */
export const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuario no autenticado'
        });
      }

      // Verificar si el usuario tiene alguno de los roles permitidos
      const hasRole = req.user.roles && req.user.roles.some(role =>
        allowedRoles.includes(role.toUpperCase())
      );

      if (!hasRole) {
        return res.status(403).json({
          success: false,
          message: `Acceso denegado. Se requiere uno de los siguientes roles: ${allowedRoles.join(', ')}`
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error al verificar roles',
        error: error.message
      });
    }
  };
};
