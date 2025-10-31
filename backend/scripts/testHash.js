import bcrypt from 'bcrypt';

const password = 'Proveedor123!';
const hash = '$2b$10$X.efdoekLWcN.bHK3g4YgenY/k3.2BFZf40jnOg5pKNz1.TlPCO8a';

console.log('Testing password comparison...');
console.log('Password:', password);
console.log('Hash:', hash);

const result = await bcrypt.compare(password, hash);
console.log('\nResult:', result ? '✅ MATCH' : '❌ NO MATCH');
