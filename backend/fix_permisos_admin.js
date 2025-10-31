import pool from './src/config/database.js';

async function fixPermisosAdmin() {
  const connection = await pool.getConnection();

  try {
    console.log('🔧 Verificando y corrigiendo permisos del usuario admin...\n');

    // 1. Obtener el rol SUPER_ADMIN
    const [roles] = await connection.query(
      "SELECT id_rol FROM sist_roles WHERE nombre = 'SUPER_ADMIN'"
    );

    if (roles.length === 0) {
      console.log('❌ Error: No se encontró el rol SUPER_ADMIN');
      return;
    }

    const idRolSuperAdmin = roles[0].id_rol;
    console.log(`✅ Rol SUPER_ADMIN encontrado (ID: ${idRolSuperAdmin})`);

    // 2. Obtener todos los permisos
    const [permisos] = await connection.query('SELECT id_permiso, codigo FROM sist_permisos');
    console.log(`✅ Se encontraron ${permisos.length} permisos en el sistema\n`);

    // 3. Asignar TODOS los permisos al rol SUPER_ADMIN
    console.log('📝 Asignando todos los permisos al rol SUPER_ADMIN...');

    for (const permiso of permisos) {
      await connection.query(
        `INSERT IGNORE INTO sist_rol_permisos (id_rol, id_permiso) VALUES (?, ?)`,
        [idRolSuperAdmin, permiso.id_permiso]
      );
    }

    console.log('✅ Todos los permisos asignados correctamente\n');

    // 4. Verificar permisos del usuario admin
    const [usuarioAdmin] = await connection.query(
      "SELECT id_usuario, email, id_rol FROM sist_usuarios WHERE email = 'admin@aproos.com'"
    );

    if (usuarioAdmin.length === 0) {
      console.log('⚠️  Usuario admin@aproos.com no encontrado');
    } else {
      const admin = usuarioAdmin[0];
      console.log(`✅ Usuario admin encontrado:`);
      console.log(`   - ID: ${admin.id_usuario}`);
      console.log(`   - Email: ${admin.email}`);
      console.log(`   - ID Rol: ${admin.id_rol}`);

      // Asignar rol SUPER_ADMIN si no lo tiene
      if (admin.id_rol !== idRolSuperAdmin) {
        await connection.query(
          'UPDATE sist_usuarios SET id_rol = ? WHERE id_usuario = ?',
          [idRolSuperAdmin, admin.id_usuario]
        );
        console.log(`   ✅ Rol actualizado a SUPER_ADMIN`);
      }
    }

    // 5. Mostrar resumen de permisos
    const [permisosAsignados] = await connection.query(`
      SELECT COUNT(*) as total
      FROM sist_rol_permisos
      WHERE id_rol = ?
    `, [idRolSuperAdmin]);

    console.log(`\n✅ Total de permisos asignados a SUPER_ADMIN: ${permisosAsignados[0].total}`);
    console.log('\n🎉 ¡Permisos corregidos exitosamente!');
    console.log('💡 Ahora cierra sesión y vuelve a iniciar sesión para aplicar los cambios.\n');

  } catch (error) {
    console.error('❌ Error al corregir permisos:', error);
  } finally {
    connection.release();
    process.exit(0);
  }
}

fixPermisosAdmin();
