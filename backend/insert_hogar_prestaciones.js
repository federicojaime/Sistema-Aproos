import pool from './src/config/database.js';

async function insertHogarPrestaciones() {
  try {
    console.log('📋 Insertando códigos de HOGAR...');

    const hogares = [
      { codigo: '6509011', descripcion: 'MODULO HOGAR(LUNES A VIERNES) -A-', valor: 965753, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509012', descripcion: 'MODULO HOGAR(LUNES A VIERNES) -B-', valor: 811667, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509013', descripcion: 'MODULO HOGAR(LUNES A VIERNES) -C-', valor: 646516, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509021', descripcion: 'MODULO HOGAR PERMANENTE -CAT A', valor: 1247266, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509022', descripcion: 'MODULO HOGAR PERMANENTE -CAT B', valor: 1047370, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509023', descripcion: 'MODULO HOGAR PERMANENTE -CAT C', valor: 832965, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509031', descripcion: 'HOGAR CON CENTRO DE DIA-L A V. -A-', valor: 1658011, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509032', descripcion: 'HOGAR CON CENTRO DE DIA-L A V. -B-', valor: 1393131, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509033', descripcion: 'HOGAR CON CENTRO DE DIA-L A V. -C-', valor: 1089271, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509041', descripcion: 'HOGAR PERMANENTE C/CTRO.DE DIA CAT A', valor: 1939524, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509042', descripcion: 'HOGAR PERMANENTE C/CTRO.DE DIA CAT B', valor: 1628835, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509043', descripcion: 'HOGAR PERMANENTE C/CTRO.DE DIA CAT C', valor: 1275720, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509051', descripcion: 'HOGAR CON C.E.T. - L A V. -A-', valor: 1743374, carencia: 0, edad_desde: 6, edad_hasta: 25, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509052', descripcion: 'HOGAR CON C.E.T. - L A V. -B-', valor: 1464538, carencia: 0, edad_desde: 6, edad_hasta: 25, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509053', descripcion: 'HOGAR CON C.E.T. - L A V. -C-', valor: 1144562, carencia: 0, edad_desde: 6, edad_hasta: 25, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509061', descripcion: 'HOGAR PERMANENTE CON C.E.T. -A-', valor: 2024887, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509062,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509062', descripcion: 'HOGAR PERMANENTE CON C.E.T. -B-', valor: 1700242, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509063,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509063', descripcion: 'HOGAR PERMANENTE CON C.E.T. -C-', valor: 1331011, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509071,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509071', descripcion: 'PEQUEÑO HOGAR LUNES A VIERNES -A-', valor: 741078, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509072,6509073,6509081,6509082,6509083' },
      { codigo: '6509072', descripcion: 'PEQUEÑO HOGAR LUNES A VIERNES -B-', valor: 623064, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509073,6509081,6509082,6509083' },
      { codigo: '6509073', descripcion: 'PEQUEÑO HOGAR LUNES A VIERNES -C-', valor: 573419, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509081,6509082,6509083' },
      { codigo: '6509081', descripcion: 'PEQUEÑO HOGAR PERMANENTE -A-', valor: 943917, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509082,6509083' },
      { codigo: '6509082', descripcion: 'PEQUEÑO HOGAR PERMANENTE -B-', valor: 755987, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509083' },
      { codigo: '6509083', descripcion: 'PEQUEÑO HOGAR PERMANENTE -C-', valor: 740439, carencia: 0, edad_desde: 0, edad_hasta: 999, auditoria: '1° VEZ', tope_mes: 1, tope_mes_accion: 'RECHAZA', incompatibles: '6509011,6509012,6509013,6509021,6509022,6509023,6509031,6509032,6509033,6509041,6509042,6509043,6509051,6509052,6509053,6509061,6509062,6509063,6509071,6509072,6509073,6509081,6509082' }
    ];

    for (const h of hogares) {
      await pool.execute(
        `INSERT INTO sist_nomenclador_prestaciones
        (codigo, descripcion, valor, carencia_meses, edad_desde, edad_hasta,
         requiere_auditoria_previa, tope_mes, tope_mes_accion, codigos_incompatibles)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          h.codigo,
          h.descripcion,
          h.valor,
          h.carencia,
          h.edad_desde,
          h.edad_hasta,
          h.auditoria,
          h.tope_mes,
          h.tope_mes_accion,
          h.incompatibles
        ]
      );
    }

    console.log(`✅ ${hogares.length} códigos de HOGAR insertados`);

    // Mostrar total
    const [result] = await pool.execute('SELECT COUNT(*) as total FROM sist_nomenclador_prestaciones');
    console.log(`\n✅ Total de prestaciones en nomenclador: ${result[0].total}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

insertHogarPrestaciones();
