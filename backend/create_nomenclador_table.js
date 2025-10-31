import pool from './src/config/database.js';

async function createNomencladorTable() {
  try {
    console.log('📋 Creando tabla de nomenclador de prestaciones...');

    // Crear tabla
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS sist_nomenclador_prestaciones (
        id_prestacion INT AUTO_INCREMENT PRIMARY KEY,
        codigo VARCHAR(20) NOT NULL UNIQUE,
        descripcion TEXT NOT NULL,
        nomenclador_apross VARCHAR(255) NULL,
        valor DECIMAL(12,2) NOT NULL,
        activo TINYINT(1) DEFAULT 1,
        fecha_alta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        modificado_por INT NULL,
        INDEX idx_codigo (codigo),
        INDEX idx_activo (activo)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabla sist_nomenclador_prestaciones creada exitosamente');

    // Insertar prestaciones del ANEXO I
    console.log('📋 Insertando prestaciones del ANEXO I...');

    const prestaciones = [
      { codigo: '6501002', descripcion: 'REHABILITACION FISIOKINESICA EN FIBROSIS QUISTICA - POR MES', valor: 260565 },
      { codigo: '6501013', descripcion: 'MODULO INTEGRAL INTESIVO -POR SEMANA- (AMBULATORIO)', valor: 108844 },
      { codigo: '6501021', descripcion: 'MODULO INTEGRAL SIMPLE - FONOAUDIOLOGIA', valor: 49482 },
      { codigo: '6501022', descripcion: 'MODULO INTEGRAL SIMPLE - KINESIOLOGIA', valor: 49482 },
      { codigo: '6501025', descripcion: 'MODULO INTEGRAL SIMPLE - PROF. EN EDUCACION DE SORDOS', valor: 49482 },
      { codigo: '6501026', descripcion: 'MODULO INTEGRAL SIMPLE - PSICOLOGIA', valor: 49482 },
      { codigo: '6501027', descripcion: 'MODULO INTEGRAL SIMPLE - PSICOMOTRICISTA', valor: 49482 },
      { codigo: '6501028', descripcion: 'MODULO INTEGRAL SIMPLE - PSICOPEDAGOGIA', valor: 49482 },
      { codigo: '6501029', descripcion: 'MODULO INTEGRAL SIMPLE - TERAPISTA OCUPACIONAL', valor: 49482 },
      { codigo: '6501030', descripcion: 'MODULO INTEGRAL SIMPLE - PROF. EN EDUCACION DE CIEGOS', valor: 49482 },
      { codigo: '6503011', descripcion: 'CENTRO DE DÍA - JORNADA SIMPLE -CAT. A-', valor: 368279 },
      { codigo: '6503012', descripcion: 'CENTRO DE DÍA - JORNADA SIMPLE -CAT. B-', valor: 309880 },
      { codigo: '6503013', descripcion: 'CENTRO DE DÍA - JORNADA SIMPLE -CAT.C-', valor: 236146 },
      { codigo: '6503021', descripcion: 'CENTRO DE DÍA JORNADA DOBLE CAT A', valor: 692259 },
      { codigo: '6503022', descripcion: 'CENTRO DE DÍA JORNADA DOBLE CAT B', valor: 581465 },
      { codigo: '6503023', descripcion: 'CENTRO DE DÍA JORNADA DOBLE CAT C', valor: 442755 },
      { codigo: '6504013', descripcion: 'C.R.P.M HEMIPLEJIA CON AFASIA O DISARTRIA (INTENSIVO)', valor: 361909 },
      { codigo: '6504023', descripcion: 'C.R.P.M HEMIPLEJIA CON AFASIA O DISARTRIA (INTENSIDAD MEDIA)', valor: 180902 },
      { codigo: '6504033', descripcion: 'C.R.P.M HEMIPLEJIA CON AFASIA O DISARTRIA (BAJA INTENSIDAD)', valor: 105028 },
      { codigo: '6504043', descripcion: 'C.R.P.M HEMIPLEJIA SIN AFASIA O DISARTRIA (INTENSIVO)', valor: 264626 },
      { codigo: '6504053', descripcion: 'C.R.P.M HEMIPLEJIA SIN AFASIA O DISARTRIA (INTENSIDAD MEDIA)', valor: 132319 },
      { codigo: '6504063', descripcion: 'C.R.P.M HEMIPLEJIA SIN AFASIA O DISARTRIA (BAJA INTENSIDAD)', valor: 75874 },
      { codigo: '6504073', descripcion: 'C.R.P.M SECUELA DE TRAU.CRANEO ENCEFÁLICO (INTENSIVO)', valor: 467019 },
      { codigo: '6504083', descripcion: 'C.R.P.M SECUELA DE TRAU.CRANEO ENCEFÁLICO (INTENSIDAD MEDIA)', valor: 233511 },
      { codigo: '6504093', descripcion: 'C.R.P.M SECUELA DE TRAU.CRANEO ENCEFÁLICO (BAJA INTENSIDAD)', valor: 140172 },
      { codigo: '6504103', descripcion: 'C.R.P.M LESIONADO MEDULAR (INTENSIVO)', valor: 264626 },
      { codigo: '6504113', descripcion: 'C.R.P.M LESIONADO MEDULAR (INTENSIDAD MEDIA)', valor: 132319 },
      { codigo: '6504123', descripcion: 'C.R.P.M LESIONADO MEDULAR (BAJA INTENSIDAD)', valor: 75874 },
      { codigo: '6504133', descripcion: 'C.R.P.M AMPUTADO MIEMBRO INFERIOR (INTENSIVO)', valor: 167264 },
      { codigo: '6504143', descripcion: 'C.R.P.M AMPUTADO MIEMBRO INFERIOR (INTENSIDAD MEDIA)', valor: 83734 },
      { codigo: '6504153', descripcion: 'C.R.P.M AMPUTADO MIEMBRO INFERIOR (BAJA INTENSIDAD)', valor: 46731 },
      { codigo: '6504163', descripcion: 'C.R.P.M AMPUTADO MIEMBRO SUPERIOR (INTENSIVO)', valor: 264626 },
      { codigo: '6504173', descripcion: 'C.R.P.M AMPUTADO MIEMBRO SUPERIOR (INTENSIDAD MEDIA)', valor: 132319 },
      { codigo: '6504183', descripcion: 'C.R.P.M AMPUTADO MIEMBRO SUPERIOR (BAJA INTENSIDAD)', valor: 75874 },
      { codigo: '6505011', descripcion: 'CTRO. EDUC. TERAPEUTICO-JORNADA SIMPLE CAT A', valor: 424677 },
      { codigo: '6505012', descripcion: 'CTRO.EDUC.TERAPEUTICO-JORNADA SIMPLE CAT B', valor: 356438 },
      { codigo: '6505013', descripcion: 'CTRO.EDUC.TERAPEUTICO-JORNADA SIMPLE CAT C', valor: 272174 },
      { codigo: '6505021', descripcion: 'C.E.-T. (JORNADA DOBLE) -A-', valor: 777621 },
      { codigo: '6505022', descripcion: 'C.E.-T. (JORNADA DOBLE) -B-', valor: 652871 },
      { codigo: '6505023', descripcion: 'C.E.-T. (JORNADA DOBLE) -C-', valor: 498046 },
      { codigo: '6506013', descripcion: 'ESTIMULACION TEMPRANA - MENSUAL-CAT. C-', valor: 260908 },
      { codigo: '6506023', descripcion: 'ESTIMULACION TEMPRANA (POR HORA)', valor: 8365 },
      { codigo: '6507011', descripcion: 'EDUCACION INICIAL-JORNADA SIMPLE -CAT. A-', valor: 368807 },
      { codigo: '6507012', descripcion: 'EDUCACION INICIAL-JORNADA SIMPLE -CAT. B-', valor: 309880 },
      { codigo: '6507013', descripcion: 'EDUCACION INICIAL-JORNADA SIMPLE -CAT. C-', valor: 236146 },
      { codigo: '6507021', descripcion: 'EDUCACION INICIAL PRE PRIMARIA (JORNADA DOBLE) -A-', valor: 692828 },
      { codigo: '6507022', descripcion: 'EDUCACION INICIAL PRE PRIMARIA (JORNADA DOBLE) -B-', valor: 581981 },
      { codigo: '6507023', descripcion: 'EDUCACION INICIAL PRE PRIMARIA (JORNADA DOBLE) -C-', valor: 443160 },
      { codigo: '6507031', descripcion: 'EDUC.GRAL.BASICA-JORNADA SIMPLE CAT A', valor: 368807 },
      { codigo: '6507032', descripcion: 'EDUC.GRAL.BASICA-JORNADA SIMPLE CAT B', valor: 309880 },
      { codigo: '6507033', descripcion: 'EDUC.GRAL.BASICA-JORNADA SIMPLE CAT C', valor: 236146 },
      { codigo: '6507041', descripcion: 'EDUC.GRAL.BASICA-JORNADA DOBLE CAT A', valor: 729226 },
      { codigo: '6507042', descripcion: 'EDUC.GRAL.BASICA-JORNADA DOBLE CAT B', valor: 612556 },
      { codigo: '6507043', descripcion: 'EDUCACION GENERAL BASICA PRIMARIA (JORNADA DOBLE) -C-', valor: 342902 },
      { codigo: '6507053', descripcion: 'APOYO A LA INTEGRACION ESCOLAR (VALOR DEL MODULO)', valor: 307645 },
      { codigo: '6507063', descripcion: 'APOYO A LA INTEGRACION ESCOLAR -HORA- CAT C', valor: 10098 },
      { codigo: '6507064', descripcion: 'MODULO DE APOYO A LA INTEGRACION ESCOLAR EN EQUIPO', valor: 475830 },
      { codigo: '6507071', descripcion: 'FORMACION -JORNADA SIMPLE -LABORAL Y/O RE CAT A', valor: 369474 },
      { codigo: '6507072', descripcion: 'FORMACION -JORNADA SIMPLE -LABORAL Y/O RE CAT B', valor: 310639 },
      { codigo: '6507073', descripcion: 'FORMACION -JORNADA SIMPLE -LABORAL Y/O RE CAT C', valor: 236307 },
      { codigo: '6507081', descripcion: 'FORMACION-JORNADA DOBLE -LABORAL Y/O REH CAT A', valor: 679449 },
      { codigo: '6507082', descripcion: 'FORMACION-JORNADA DOBLE -LABORAL Y/O REH CAT B', valor: 571240 },
      { codigo: '6507083', descripcion: 'FORMACION-JORNADA DOBLE -LABORAL Y/O REH CAT C', valor: 435250 },
      { codigo: '6508012', descripcion: 'INTERNACION PARA REHABILITACION INTENSIVA - ARANCEL DIARIO', valor: 99453 },
      { codigo: '6508013', descripcion: 'INTERNACION PARA REHABILITACION INTENSIVA - ARANCEL MENSUAL', valor: 3540814 },
      { codigo: '6508014', descripcion: 'INTERNACION PARA REHABILITACION DE PACIENTE CRONICO', valor: 2190759 },
      { codigo: '6509011', descripcion: 'MODULO HOGAR(LUNES A VIERNES) -A-', valor: 965753 },
      { codigo: '6509012', descripcion: 'MODULO HOGAR(LUNES A VIERNES) -B-', valor: 811667 },
      { codigo: '6509013', descripcion: 'MODULO HOGAR(LUNES A VIERNES) -C-', valor: 646516 },
      { codigo: '6509021', descripcion: 'MODULO HOGAR PERMANENTE -CAT A', valor: 1247266 },
      { codigo: '6509022', descripcion: 'MODULO HOGAR PERMANENTE -CAT B', valor: 1047370 },
      { codigo: '6509023', descripcion: 'MODULO HOGAR PERMANENTE -CAT C', valor: 832965 },
      { codigo: '6509031', descripcion: 'HOGAR CON CENTRO DE DIA-L A V. -A-', valor: 1658011 },
      { codigo: '6509032', descripcion: 'HOGAR CON CENTRO DE DIA-L A V. -B-', valor: 1393131 },
      { codigo: '6509033', descripcion: 'HOGAR CON CENTRO DE DIA-L A V. -C-', valor: 1089271 },
      { codigo: '6509041', descripcion: 'HOGAR PERMANENTE C/CTRO.DE DIA CAT A', valor: 1939524 },
      { codigo: '6509042', descripcion: 'HOGAR PERMANENTE C/CTRO.DE DIA CAT B', valor: 1628835 },
      { codigo: '6509043', descripcion: 'HOGAR PERMANENTE C/CTRO.DE DIA CAT C', valor: 1275720 },
      { codigo: '6509051', descripcion: 'HOGAR CON C.E.T. - L A V. -A-', valor: 1743374 },
      { codigo: '6509052', descripcion: 'HOGAR CON C.E.T. - L A V. -B-', valor: 1464538 },
      { codigo: '6509053', descripcion: 'HOGAR CON C.E.T. - L A V. -C-', valor: 1144562 },
      { codigo: '6509061', descripcion: 'HOGAR PERMANENTE CON C.E.T. -A-', valor: 2024887 },
      { codigo: '6509062', descripcion: 'HOGAR PERMANENTE CON C.E.T. -B-', valor: 1700242 },
      { codigo: '6509063', descripcion: 'HOGAR PERMANENTE CON C.E.T. -C-', valor: 1331011 },
      { codigo: '6509071', descripcion: 'PEQUEÑO HOGAR LUNES A VIERNES -A-', valor: 741078 },
      { codigo: '6509072', descripcion: 'PEQUEÑO HOGAR LUNES A VIERNES -B-', valor: 623064 },
      { codigo: '6509073', descripcion: 'PEQUEÑO HOGAR LUNES A VIERNES -C-', valor: 573419 },
      { codigo: '6509081', descripcion: 'PEQUEÑO HOGAR PERMANENTE -A-', valor: 943917 },
      { codigo: '6509082', descripcion: 'PEQUEÑO HOGAR PERMANENTE -B-', valor: 755987 },
      { codigo: '6509083', descripcion: 'PEQUEÑO HOGAR PERMANENTE -C-', valor: 740439 },
      { codigo: '6501031', descripcion: 'MODULO INTEGRAL SIMPLE - KINESIOLOGIA RESPIRATORIA', valor: 65784 },
      { codigo: '6501032', descripcion: 'MODULO DE REHABILITACION INTENSIVO (INSTITUCIONES)', valor: 435377 },
      { codigo: '6501033', descripcion: 'MODULO DE REHABILITACION SIMPLE (INSTITUCIONES)', valor: 261883 },
      { codigo: '6501014', descripcion: 'TRANSPORTE POR KM RECORRIDO', valor: 541.76 },
      { codigo: '6501015', descripcion: 'TRANSPORTE POR KM PARA TERAPIA', valor: 541.76 },
      { codigo: '6501024', descripcion: 'ADICIONAL TRANSPORTE P/KM RECORRIDO', valor: 183.94 }
    ];

    for (const prest of prestaciones) {
      await pool.execute(
        `INSERT INTO sist_nomenclador_prestaciones (codigo, descripcion, valor)
         VALUES (?, ?, ?)`,
        [prest.codigo, prest.descripcion, prest.valor]
      );
    }

    console.log(`✅ ${prestaciones.length} prestaciones insertadas exitosamente`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createNomencladorTable();
