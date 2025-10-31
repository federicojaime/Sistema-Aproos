import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: 'srv1597.hstgr.io',
  port: 3306,
  user: 'u565673608_AltaLuna',
  password: '/?t0Awn@7T',
  database: 'u565673608_AltaLuna'
});

try {
  console.log('✅ Conectado a MySQL');

  // Crear permisos para SAID
  const permisos = [
    { codigo: 'SAID_CREAR', nombre: 'Crear Solicitud SAID', descripcion: 'Puede crear nuevas solicitudes de autorización SAID' },
    { codigo: 'SAID_VER', nombre: 'Ver Solicitudes SAID', descripcion: 'Puede ver solicitudes SAID' },
    { codigo: 'SAID_EDITAR', nombre: 'Editar Solicitud SAID', descripcion: 'Puede editar solicitudes SAID' },
    { codigo: 'SAID_ASIGNAR', nombre: 'Asignar Auditor', descripcion: 'Puede asignar auditores a solicitudes SAID' },
    { codigo: 'SAID_APROBAR', nombre: 'Aprobar Solicitud', descripcion: 'Puede aprobar solicitudes SAID' },
    { codigo: 'SAID_RECHAZAR', nombre: 'Rechazar Solicitud', descripcion: 'Puede rechazar solicitudes SAID' },
    { codigo: 'SAID_OBSERVAR', nombre: 'Observar Solicitud', descripcion: 'Puede marcar solicitudes como observadas' },
  ];

  for (const permiso of permisos) {
    await connection.query(
      `INSERT INTO sist_permisos (codigo, nombre, descripcion, modulo, activo)
       VALUES (?, ?, ?, 'SAID', 1)
       ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), descripcion = VALUES(descripcion)`,
      [permiso.codigo, permiso.nombre, permiso.descripcion]
    );
    console.log(`✅ Permiso creado: ${permiso.codigo}`);
  }

  // Asignar permisos al rol SUPER_ADMIN
  const [superAdminRole] = await connection.query(
    'SELECT id_rol FROM sist_roles WHERE nombre = ?',
    ['SUPER_ADMIN']
  );

  if (superAdminRole.length > 0) {
    const idRol = superAdminRole[0].id_rol;

    for (const permiso of permisos) {
      const [permisoRow] = await connection.query(
        'SELECT id_permiso FROM sist_permisos WHERE codigo = ?',
        [permiso.codigo]
      );

      if (permisoRow.length > 0) {
        await connection.query(
          `INSERT IGNORE INTO sist_rol_permisos (id_rol, id_permiso)
           VALUES (?, ?)`,
          [idRol, permisoRow[0].id_permiso]
        );
      }
    }

    console.log('✅ Permisos asignados al rol SUPER_ADMIN');
  }

  // Asignar permisos básicos al rol PROVEEDOR
  const [proveedorRole] = await connection.query(
    'SELECT id_rol FROM sist_roles WHERE nombre = ?',
    ['PROVEEDOR']
  );

  if (proveedorRole.length > 0) {
    const idRol = proveedorRole[0].id_rol;
    const permisosProveedor = ['SAID_CREAR', 'SAID_VER'];

    for (const codigoPermiso of permisosProveedor) {
      const [permisoRow] = await connection.query(
        'SELECT id_permiso FROM sist_permisos WHERE codigo = ?',
        [codigoPermiso]
      );

      if (permisoRow.length > 0) {
        await connection.query(
          `INSERT IGNORE INTO sist_rol_permisos (id_rol, id_permiso)
           VALUES (?, ?)`,
          [idRol, permisoRow[0].id_permiso]
        );
      }
    }

    console.log('✅ Permisos básicos asignados al rol PROVEEDOR');
  }

  // Asignar permisos de auditoría al rol AUDITOR
  const [auditorRole] = await connection.query(
    'SELECT id_rol FROM sist_roles WHERE nombre = ?',
    ['AUDITOR']
  );

  if (auditorRole.length > 0) {
    const idRol = auditorRole[0].id_rol;
    const permisosAuditor = ['SAID_VER', 'SAID_APROBAR', 'SAID_RECHAZAR', 'SAID_OBSERVAR'];

    for (const codigoPermiso of permisosAuditor) {
      const [permisoRow] = await connection.query(
        'SELECT id_permiso FROM sist_permisos WHERE codigo = ?',
        [codigoPermiso]
      );

      if (permisoRow.length > 0) {
        await connection.query(
          `INSERT IGNORE INTO sist_rol_permisos (id_rol, id_permiso)
           VALUES (?, ?)`,
          [idRol, permisoRow[0].id_permiso]
        );
      }
    }

    console.log('✅ Permisos de auditoría asignados al rol AUDITOR');
  }

  console.log('');
  console.log('✅ ¡Permisos SAID creados y asignados exitosamente!');

} catch (error) {
  console.error('❌ Error:', error);
} finally {
  await connection.end();
}
