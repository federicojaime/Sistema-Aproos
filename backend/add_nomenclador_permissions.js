import pool from './src/config/database.js';

async function addNomencladorPermissions() {
  try {
    console.log('📋 Agregando permisos de nomenclador...');

    const permisos = [
      { codigo: 'nomenclador.view', nombre: 'Ver nomenclador SAID', modulo: 'nomenclador' },
      { codigo: 'nomenclador.create', nombre: 'Crear prestaciones en nomenclador', modulo: 'nomenclador' },
      { codigo: 'nomenclador.edit', nombre: 'Editar prestaciones en nomenclador', modulo: 'nomenclador' },
      { codigo: 'nomenclador.delete', nombre: 'Eliminar prestaciones en nomenclador', modulo: 'nomenclador' },
    ];

    for (const permiso of permisos) {
      // Verificar si ya existe
      const [existente] = await pool.execute(
        'SELECT id_permiso FROM sist_permisos WHERE codigo = ?',
        [permiso.codigo]
      );

      if (existente.length === 0) {
        const [result] = await pool.execute(
          'INSERT INTO sist_permisos (codigo, nombre, modulo, activo) VALUES (?, ?, ?, 1)',
          [permiso.codigo, permiso.nombre, permiso.modulo]
        );
        console.log(`✅ Permiso creado: ${permiso.codigo}`);

        // Asignar al rol SUPER_ADMIN (id_rol = 1)
        await pool.execute(
          'INSERT INTO sist_rol_permisos (id_rol, id_permiso) VALUES (1, ?)',
          [result.insertId]
        );
        console.log(`   ✓ Asignado a SUPER_ADMIN`);
      } else {
        console.log(`⚠️  Permiso ya existe: ${permiso.codigo}`);
      }
    }

    console.log('\n✅ Permisos de nomenclador configurados correctamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

addNomencladorPermissions();
