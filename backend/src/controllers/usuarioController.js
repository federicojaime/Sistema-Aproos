import Usuario from '../models/Usuario.js';
import bcrypt from 'bcrypt';

/**
 * Obtener todos los usuarios con filtros
 */
export const getUsuarios = async (req, res) => {
  try {
    const { rol, activo, search } = req.query;

    let query = `
      SELECT
        u.id_usuario,
        u.username,
        u.email,
        u.nombre,
        u.apellido,
        u.dni,
        u.telefono,
        u.activo,
        u.ultimo_login,
        u.fecha_alta,
        GROUP_CONCAT(DISTINCT r.nombre) as roles,
        COALESCE(p.razon_social, pd.razon_social) as razon_social,
        COALESCE(p.direccion, pd.direccion) as direccion,
        COALESCE(p.ciudad, pd.localidad) as localidad
      FROM sist_usuarios u
      LEFT JOIN sist_usuario_roles ur ON u.id_usuario = ur.id_usuario
      LEFT JOIN sist_roles r ON ur.id_rol = r.id_rol
      LEFT JOIN sist_proveedores p ON u.id_usuario = p.id_usuario
      LEFT JOIN sist_proveedores_prestador_dii pd ON u.id_usuario = pd.id_usuario
      WHERE u.id_obra_social = ?
    `;

    const params = [req.user.id_obra_social];

    // Filtro por rol
    if (rol) {
      query += ` AND r.nombre = ?`;
      params.push(rol);
    }

    // Filtro por estado activo
    if (activo !== undefined) {
      query += ` AND u.activo = ?`;
      params.push(activo === 'true' ? 1 : 0);
    }

    // Búsqueda por nombre, apellido, username o DNI
    if (search) {
      query += ` AND (u.nombre LIKE ? OR u.apellido LIKE ? OR u.username LIKE ? OR u.dni LIKE ?)`;
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam, searchParam);
    }

    query += ` GROUP BY u.id_usuario ORDER BY u.fecha_alta DESC`;

    const { query: dbQuery } = await import('../config/database.js');
    const usuarios = await dbQuery(query, params);

    res.json({
      success: true,
      data: usuarios.map(u => ({
        ...u,
        roles: u.roles ? u.roles.split(',') : [],
      })),
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuarios',
      error: error.message,
    });
  }
};

/**
 * Obtener un usuario por ID
 */
export const getUsuarioById = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findById(id);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    // Verificar que pertenece a la misma obra social
    if (usuario.id_obra_social !== req.user.id_obra_social) {
      return res.status(403).json({
        success: false,
        message: 'No tiene permisos para ver este usuario',
      });
    }

    res.json({
      success: true,
      data: usuario,
    });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuario',
      error: error.message,
    });
  }
};

/**
 * Crear un nuevo usuario
 */
export const createUsuario = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      nombre,
      apellido,
      dni,
      telefono,
      roles,
      // Nuevos campos para prestador
      razon_social,
      direccion,
      localidad,
    } = req.body;

    // Validar campos requeridos
    if (!username || !email || !password || !nombre || !apellido) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos requeridos',
      });
    }

    // Verificar si el username ya existe
    const { query: dbQuery } = await import('../config/database.js');
    const existingUser = await dbQuery(
      'SELECT id_usuario FROM sist_usuarios WHERE username = ?',
      [username]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'El nombre de usuario ya está en uso',
      });
    }

    // Verificar si el email ya existe
    const existingEmail = await dbQuery(
      'SELECT id_usuario FROM sist_usuarios WHERE email = ?',
      [email]
    );

    if (existingEmail.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está en uso',
      });
    }

    // Hash del password
    const password_hash = await bcrypt.hash(password, 10);

    // Crear usuario
    const result = await dbQuery(
      `INSERT INTO sist_usuarios (
        id_obra_social,
        username,
        email,
        password_hash,
        nombre,
        apellido,
        dni,
        telefono,
        activo,
        email_verificado,
        creado_por
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)`,
      [
        req.user.id_obra_social,
        username,
        email,
        password_hash,
        nombre,
        apellido,
        dni || null,
        telefono || null,
        req.user.id,
      ]
    );

    const userId = result.insertId;

    // Asignar roles
    let esProveedor = false;
    if (roles && Array.isArray(roles) && roles.length > 0) {
      for (const rolId of roles) {
        await dbQuery(
          'INSERT INTO sist_usuario_roles (id_usuario, id_rol, asignado_por) VALUES (?, ?, ?)',
          [userId, rolId, req.user.id]
        );

        // Verificar si es un rol de proveedor
        const rolInfo = await dbQuery('SELECT nombre FROM sist_roles WHERE id_rol = ?', [rolId]);
        if (rolInfo.length > 0 && (rolInfo[0].nombre === 'PROVEEDOR' || rolInfo[0].nombre === 'PROVEEDOR_ADMIN')) {
          esProveedor = true;
        }
      }
    }

    // Si es proveedor, crear automáticamente sus registros como prestador en las 3 categorías
    if (esProveedor) {
      // Usar datos del formulario o defaults
      const razonSocialPrestador = razon_social || `${apellido}, ${nombre}`;
      const cuitPrestador = dni || '00-00000000-0';
      const direccionPrestador = direccion || '';
      const localidadPrestador = localidad || '';
      const emailPrestador = email;
      const telefonoPrestador = telefono || '';
      const responsableNombre = `${apellido}, ${nombre}`;

      // Crear registro prestador DII (institucional)
      await dbQuery(
        `INSERT INTO sist_proveedores_prestador_dii (
          id_usuario,
          razon_social,
          cuit,
          direccion,
          localidad,
          responsable_nombre,
          telefono,
          email
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, razonSocialPrestador, cuitPrestador, direccionPrestador, localidadPrestador, responsableNombre, telefonoPrestador, emailPrestador]
      );

      // Crear registro prestador DIS (individual)
      await dbQuery(
        `INSERT INTO sist_proveedores_prestador_dis (
          id_usuario,
          razon_social,
          cuit,
          direccion_atencion,
          localidad,
          telefono_1,
          telefono_2,
          email
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, razonSocialPrestador, cuitPrestador, direccionPrestador, localidadPrestador, telefonoPrestador, null, emailPrestador]
      );

      // Crear registro prestador TRD (transporte)
      await dbQuery(
        `INSERT INTO sist_proveedores_prestador_trd (
          id_usuario,
          razon_social,
          cuit,
          direccion,
          localidad,
          telefono_1,
          telefono_2,
          email
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, razonSocialPrestador, cuitPrestador, direccionPrestador, localidadPrestador, telefonoPrestador, null, emailPrestador]
      );
    }

    // Obtener el usuario creado con sus roles
    const nuevoUsuario = await Usuario.findById(userId);

    res.status(201).json({
      success: true,
      message: esProveedor ? 'Usuario proveedor creado exitosamente con sus datos de prestador' : 'Usuario creado exitosamente',
      data: nuevoUsuario,
    });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear usuario',
      error: error.message,
    });
  }
};

/**
 * Actualizar un usuario
 */
export const updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      email,
      nombre,
      apellido,
      dni,
      telefono,
      activo,
      roles,
      razon_social,
      direccion,
      localidad,
    } = req.body;

    // Verificar que el usuario existe y pertenece a la misma obra social
    const usuario = await Usuario.findById(id);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    if (usuario.id_obra_social !== req.user.id_obra_social) {
      return res.status(403).json({
        success: false,
        message: 'No tiene permisos para editar este usuario',
      });
    }

    const { query: dbQuery } = await import('../config/database.js');

    // Preparar query de actualización
    // Si activo está presente en el body, incluirlo en la actualización
    // Si no está presente, mantener el valor actual (importante para cuando un usuario edita su propio perfil)
    let updateQuery;
    let updateParams;

    if (activo !== undefined) {
      updateQuery = `UPDATE sist_usuarios
                     SET email = ?, nombre = ?, apellido = ?, dni = ?, telefono = ?, activo = ?
                     WHERE id_usuario = ?`;
      updateParams = [email, nombre, apellido, dni || null, telefono || null, activo ? 1 : 0, id];
    } else {
      updateQuery = `UPDATE sist_usuarios
                     SET email = ?, nombre = ?, apellido = ?, dni = ?, telefono = ?
                     WHERE id_usuario = ?`;
      updateParams = [email, nombre, apellido, dni || null, telefono || null, id];
    }

    // Actualizar datos del usuario
    await dbQuery(updateQuery, updateParams);

    // Actualizar roles si se proporcionaron
    let esProveedor = false;
    if (roles && Array.isArray(roles)) {
      // Eliminar roles actuales
      await dbQuery('DELETE FROM sist_usuario_roles WHERE id_usuario = ?', [id]);

      // Asignar nuevos roles
      for (const rolId of roles) {
        await dbQuery(
          'INSERT INTO sist_usuario_roles (id_usuario, id_rol, asignado_por) VALUES (?, ?, ?)',
          [id, rolId, req.user.id]
        );

        // Verificar si es rol de proveedor
        const rolInfo = await dbQuery('SELECT nombre FROM sist_roles WHERE id_rol = ?', [rolId]);
        if (rolInfo.length > 0 && (rolInfo[0].nombre === 'PROVEEDOR' || rolInfo[0].nombre === 'PROVEEDOR_ADMIN')) {
          esProveedor = true;
        }
      }
    }

    // Si es proveedor y se proporcionaron datos de prestador, actualizarlos
    if (esProveedor && (razon_social || direccion || localidad)) {
      const razonSocialPrestador = razon_social || `${apellido}, ${nombre}`;
      const cuitPrestador = dni || '00-00000000-0';
      const direccionPrestador = direccion || '';
      const localidadPrestador = localidad || '';
      const emailPrestador = email;
      const telefonoPrestador = telefono || '';

      // Actualizar o crear registro en sist_proveedores
      const existingProveedor = await dbQuery(
        'SELECT * FROM sist_proveedores WHERE id_usuario = ?',
        [id]
      );

      if (existingProveedor.length > 0) {
        // Actualizar
        await dbQuery(
          `UPDATE sist_proveedores
           SET razon_social = ?, cuit = ?, direccion = ?, ciudad = ?, telefono = ?, email_comercial = ?, fecha_modificacion = NOW()
           WHERE id_usuario = ?`,
          [razonSocialPrestador, cuitPrestador, direccionPrestador, localidadPrestador, telefonoPrestador, emailPrestador, id]
        );
      } else {
        // Crear
        await dbQuery(
          `INSERT INTO sist_proveedores
           (id_usuario, id_obra_social, razon_social, cuit, direccion, ciudad, telefono, email_comercial, habilitado, fecha_alta)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW())`,
          [id, usuario.id_obra_social, razonSocialPrestador, cuitPrestador, direccionPrestador, localidadPrestador, telefonoPrestador, emailPrestador]
        );
      }

      // Actualizar prestadores en las 3 categorías
      const responsableNombre = `${apellido}, ${nombre}`;

      // Actualizar prestador DII
      const existingDII = await dbQuery(
        'SELECT * FROM sist_proveedores_prestador_dii WHERE id_usuario = ?',
        [id]
      );
      if (existingDII.length > 0) {
        await dbQuery(
          `UPDATE sist_proveedores_prestador_dii
           SET razon_social = ?, cuit = ?, direccion = ?, localidad = ?, responsable_nombre = ?, telefono = ?, email = ?, fecha_modificacion = NOW()
           WHERE id_usuario = ?`,
          [razonSocialPrestador, cuitPrestador, direccionPrestador, localidadPrestador, responsableNombre, telefonoPrestador, emailPrestador, id]
        );
      }

      // Actualizar prestador DIS
      const existingDIS = await dbQuery(
        'SELECT * FROM sist_proveedores_prestador_dis WHERE id_usuario = ?',
        [id]
      );
      if (existingDIS.length > 0) {
        await dbQuery(
          `UPDATE sist_proveedores_prestador_dis
           SET razon_social = ?, cuit = ?, direccion_atencion = ?, localidad = ?, telefono_1 = ?, email = ?, fecha_modificacion = NOW()
           WHERE id_usuario = ?`,
          [razonSocialPrestador, cuitPrestador, direccionPrestador, localidadPrestador, telefonoPrestador, emailPrestador, id]
        );
      }

      // Actualizar prestador TRD
      const existingTRD = await dbQuery(
        'SELECT * FROM sist_proveedores_prestador_trd WHERE id_usuario = ?',
        [id]
      );
      if (existingTRD.length > 0) {
        await dbQuery(
          `UPDATE sist_proveedores_prestador_trd
           SET razon_social = ?, cuit = ?, direccion = ?, localidad = ?, telefono_1 = ?, email = ?, fecha_modificacion = NOW()
           WHERE id_usuario = ?`,
          [razonSocialPrestador, cuitPrestador, direccionPrestador, localidadPrestador, telefonoPrestador, emailPrestador, id]
        );
      }
    }

    // Obtener el usuario actualizado
    const usuarioActualizado = await Usuario.findById(id);

    res.json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      data: usuarioActualizado,
    });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar usuario',
      error: error.message,
    });
  }
};

/**
 * Eliminar (desactivar) un usuario
 */
export const deleteUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que el usuario existe y pertenece a la misma obra social
    const usuario = await Usuario.findById(id);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    if (usuario.id_obra_social !== req.user.id_obra_social) {
      return res.status(403).json({
        success: false,
        message: 'No tiene permisos para eliminar este usuario',
      });
    }

    // No se puede eliminar a sí mismo
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'No puede eliminar su propio usuario',
      });
    }

    // Desactivar usuario (soft delete)
    const { query: dbQuery } = await import('../config/database.js');
    await dbQuery(
      'UPDATE sist_usuarios SET activo = 0 WHERE id_usuario = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Usuario desactivado exitosamente',
    });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar usuario',
      error: error.message,
    });
  }
};

/**
 * Obtener todos los roles disponibles
 */
export const getRoles = async (req, res) => {
  try {
    const { query: dbQuery } = await import('../config/database.js');
    const roles = await dbQuery(
      'SELECT id_rol, nombre, descripcion, nivel_acceso FROM sist_roles WHERE activo = 1 ORDER BY nivel_acceso DESC'
    );

    res.json({
      success: true,
      data: roles,
    });
  } catch (error) {
    console.error('Error al obtener roles:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener roles',
      error: error.message,
    });
  }
};

/**
 * Obtener lista de auditores activos
 */
export const getAuditores = async (req, res) => {
  try {
    const { query: dbQuery } = await import('../config/database.js');

    const auditores = await dbQuery(
      `SELECT DISTINCT
        u.id_usuario,
        u.username,
        u.email,
        u.nombre,
        u.apellido,
        u.dni,
        u.telefono
      FROM sist_usuarios u
      INNER JOIN sist_usuario_roles ur ON u.id_usuario = ur.id_usuario
      INNER JOIN sist_roles r ON ur.id_rol = r.id_rol
      WHERE u.activo = 1
        AND r.nombre = 'AUDITOR'
        AND u.id_obra_social = ?
      ORDER BY u.apellido, u.nombre`,
      [req.user.id_obra_social]
    );

    res.json({
      success: true,
      data: auditores,
    });
  } catch (error) {
    console.error('Error al obtener auditores:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener auditores',
      error: error.message,
    });
  }
};

/**
 * Cambiar password de un usuario
 */
export const changePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 8 caracteres',
      });
    }

    // Verificar permisos
    const usuario = await Usuario.findById(id);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    if (usuario.id_obra_social !== req.user.id_obra_social) {
      return res.status(403).json({
        success: false,
        message: 'No tiene permisos para cambiar la contraseña de este usuario',
      });
    }

    // Hash del nuevo password
    const password_hash = await bcrypt.hash(newPassword, 10);

    // Actualizar password
    const { query: dbQuery } = await import('../config/database.js');
    await dbQuery(
      'UPDATE sist_usuarios SET password_hash = ? WHERE id_usuario = ?',
      [password_hash, id]
    );

    res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente',
    });
  } catch (error) {
    console.error('Error al cambiar contraseña:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cambiar contraseña',
      error: error.message,
    });
  }
};
