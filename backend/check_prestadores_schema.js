import pool from './src/config/database.js';

async function checkSchema() {
  try {
    console.log('📋 Columnas de sist_proveedores_prestador_dii:\n');
    const [columnsDII] = await pool.execute('DESCRIBE sist_proveedores_prestador_dii');
    columnsDII.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type})`);
    });

    console.log('\n📋 Columnas de sist_proveedores_prestador_dis:\n');
    const [columnsDIS] = await pool.execute('DESCRIBE sist_proveedores_prestador_dis');
    columnsDIS.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type})`);
    });

    console.log('\n📋 Columnas de sist_proveedores_prestador_trd:\n');
    const [columnsTRD] = await pool.execute('DESCRIBE sist_proveedores_prestador_trd');
    columnsTRD.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkSchema();
