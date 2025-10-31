import pool from './src/config/database.js';

async function checkSchema() {
  try {
    const [columns] = await pool.execute(
      'DESCRIBE sist_proveedores'
    );

    console.log('📋 Columnas de sist_proveedores:\n');
    columns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : ''}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkSchema();
