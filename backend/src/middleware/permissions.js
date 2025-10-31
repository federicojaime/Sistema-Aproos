import Usuario from '../models/Usuario.js';

/**
 * Middleware para verificar permisos
 * @param {string|string[]} requiredPermissions - Permiso(s) requerido(s)
 */
export const requirePermission = (requiredPermissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuario no autenticado'
        });
      }

      // Convertir a array si es un string
      const permissions = Array.isArray(requiredPermissions)
        ? requiredPermissions
        : [requiredPermissions];

      // Obtener permisos del usuario
      const userPermissions = await Usuario.getPermissions(req.user.id);
      const userPermissionCodes = userPermissions.map(p => p.codigo);

      // Verificar si tiene al menos uno de los permisos requeridos
      const hasPermission = permissions.some(permission =>
        userPermissionCodes.includes(permission)
      );

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: 'No tienes permisos suficientes para realizar esta acción',
          required: permissions,
          current: userPermissionCodes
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
 * Middleware para verificar rol
 * @param {string|string[]} requiredRoles - Rol(es) requerido(s)
 */
export const requireRole = (requiredRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
    }

    // Convertir a array si es un string
    const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];

    // Verificar si tiene al menos uno de los roles requeridos
    const hasRole = roles.some(role => req.user.roles.includes(role));

    if (!hasRole) {
      return res.status(403).json({
        success: false,
        message: 'No tienes el rol necesario para realizar esta acción',
        required: roles,
        current: req.user.roles
      });
    }

    next();
  };
};

/**
 * Middleware para verificar que el usuario pertenece a la misma obra social
 */
export const requireSameObraSocial = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Usuario no autenticado'
    });
  }

  const { id_obra_social } = req.body;

  // Si no se proporciona id_obra_social en el body, tomar del user
  if (!id_obra_social) {
    req.body.id_obra_social = req.user.id_obra_social;
    return next();
  }

  // Verificar que coincida con la obra social del usuario
  // (excepto para SUPER_ADMIN)
  if (req.user.roles.includes('SUPER_ADMIN')) {
    return next();
  }

  if (parseInt(id_obra_social) !== parseInt(req.user.id_obra_social)) {
    return res.status(403).json({
      success: false,
      message: 'No puedes acceder a recursos de otra obra social'
    });
  }

  next();
};

/**
 * Middleware para verificar que el usuario puede acceder a un proveedor
 */
export const canAccessProvider = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
    }

    // SUPER_ADMIN y ADMIN pueden acceder a todo
    if (req.user.roles.includes('SUPER_ADMIN') || req.user.roles.includes('ADMIN')) {
      return next();
    }

    // Auditores pueden ver proveedores de su obra social
    if (req.user.roles.some(r => r.includes('AUDITOR'))) {
      return next();
    }

    // Proveedores solo pueden ver su propia info
    if (req.user.roles.includes('PROVEEDOR') || req.user.roles.includes('PROVEEDOR_ADMIN')) {
      const providerInfo = await Usuario.getProviderInfo(req.user.id);

      if (!providerInfo) {
        return res.status(403).json({
          success: false,
          message: 'No se encontró información de proveedor'
        });
      }

      // Agregar id_proveedor al request
      req.user.id_proveedor = providerInfo.id_proveedor;
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error al verificar acceso',
      error: error.message
    });
  }
};
