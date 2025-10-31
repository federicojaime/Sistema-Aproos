import bcrypt from 'bcrypt';

const password = 'Proveedor123!';

console.log('🔐 Generando hash de password...\n');
console.log(`Password: ${password}\n`);

const hash = await bcrypt.hash(password, 10);
console.log('Hash generado:');
console.log(hash);

console.log('\n📝 Usa este hash en la base de datos para el campo password_hash\n');

console.log('SQL Update:');
console.log(`UPDATE sist_usuarios SET password_hash = '${hash}' WHERE username IN ('proveedor1', 'proveedor2', 'proveedor.admin', 'auditor1', 'auditor.senior', 'auditor.jefe');`);
