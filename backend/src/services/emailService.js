import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Configurar transportador de Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Verificar configuración del transporter
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Error en configuración de email:', error);
  } else {
    console.log('✅ Servidor de email configurado correctamente');
  }
});

/**
 * Plantilla HTML base con logo de APROOS
 */
const getHTMLTemplate = (title, content) => {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background-color: #f5f8fa;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
    }
    .header {
      background: linear-gradient(135deg, #1BA39C 0%, #158F89 100%);
      padding: 30px 20px;
      text-align: center;
    }
    .logo {
      max-width: 200px;
      height: auto;
    }
    .content {
      padding: 40px 30px;
      color: #333333;
      line-height: 1.6;
    }
    .title {
      color: #1BA39C;
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 20px;
    }
    .info-box {
      background-color: #f5f8fa;
      border-left: 4px solid #1BA39C;
      padding: 15px 20px;
      margin: 20px 0;
    }
    .info-box strong {
      color: #1BA39C;
    }
    .button {
      display: inline-block;
      padding: 12px 30px;
      background-color: #1BA39C;
      color: #ffffff !important;
      text-decoration: none;
      border-radius: 5px;
      margin: 20px 0;
      font-weight: bold;
    }
    .button:hover {
      background-color: #158F89;
    }
    .footer {
      background-color: #f5f8fa;
      padding: 20px;
      text-align: center;
      color: #666666;
      font-size: 12px;
    }
    .footer a {
      color: #1BA39C;
      text-decoration: none;
    }
    .alert {
      padding: 15px;
      margin: 20px 0;
      border-radius: 5px;
    }
    .alert-success {
      background-color: #d4edda;
      border: 1px solid #c3e6cb;
      color: #155724;
    }
    .alert-warning {
      background-color: #fff3cd;
      border: 1px solid #ffeeba;
      color: #856404;
    }
    .alert-danger {
      background-color: #f8d7da;
      border: 1px solid #f5c6cb;
      color: #721c24;
    }
    .alert-info {
      background-color: #d1ecf1;
      border: 1px solid #bee5eb;
      color: #0c5460;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <img src="https://i.ibb.co/Y77Cyn41/logo-3.png" alt="APROOS" class="logo">
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>
        <strong>APROOS</strong> - Asociación de Profesionales de Obras Sociales<br>
        Sistema de Gestión de Empadronamiento y Auditoría
      </p>
      <p>
        Este es un correo automático, por favor no responder.<br>
        Para más información visite <a href="${process.env.FRONTEND_URL}">${process.env.FRONTEND_URL}</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;
};

/**
 * Enviar email genérico
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    // Si está en modo test, redirigir a email de prueba
    const recipient = process.env.EMAIL_TEST_MODE === 'true'
      ? process.env.EMAIL_TEST_RECIPIENT
      : to;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: recipient,
      subject: process.env.EMAIL_TEST_MODE === 'true'
        ? `[TEST] ${subject}`
        : subject,
      html: html || text,
      text: text,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ Email enviado a: ${recipient}`);
    console.log(`   Asunto: ${subject}`);
    console.log(`   MessageId: ${info.messageId}`);

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error al enviar email:', error);
    throw error;
  }
};

/**
 * Email: Nueva solicitud SAID creada
 */
export const sendSolicitudCreadaEmail = async (solicitud, usuario) => {
  const content = `
    <h2 class="title">Nueva Solicitud SAID Creada</h2>
    <p>Se ha registrado una nueva solicitud en el sistema.</p>

    <div class="info-box">
      <strong>Número de Solicitud:</strong> ${solicitud.numero_solicitud}<br>
      <strong>Paciente:</strong> ${solicitud.apellido_afiliado}, ${solicitud.nombre_afiliado}<br>
      <strong>DNI:</strong> ${solicitud.dni_afiliado}<br>
      <strong>CUD:</strong> ${solicitud.cud_numero}<br>
      <strong>Creada por:</strong> ${usuario.nombre} ${usuario.apellido}
    </div>

    <p>La solicitud está pendiente de revisión y asignación de auditor.</p>

    <a href="${process.env.FRONTEND_URL}/solicitudes-said/${solicitud.id}" class="button">
      Ver Solicitud
    </a>
  `;

  return await sendEmail({
    to: usuario.email,
    subject: `Nueva Solicitud SAID - ${solicitud.numero_solicitud}`,
    html: getHTMLTemplate('Nueva Solicitud SAID', content),
  });
};

/**
 * Email: Solicitud aprobada
 */
export const sendSolicitudAprobadaEmail = async (solicitud, auditor) => {
  const content = `
    <h2 class="title">Solicitud SAID Aprobada</h2>

    <div class="alert alert-success">
      <strong>¡Solicitud Aprobada!</strong><br>
      La solicitud ${solicitud.numero_solicitud} ha sido aprobada.
    </div>

    <div class="info-box">
      <strong>Número de Solicitud:</strong> ${solicitud.numero_solicitud}<br>
      <strong>Paciente:</strong> ${solicitud.apellido_afiliado}, ${solicitud.nombre_afiliado}<br>
      <strong>DNI:</strong> ${solicitud.dni_afiliado}<br>
      <strong>Aprobada por:</strong> ${auditor.nombre} ${auditor.apellido}<br>
      <strong>Fecha:</strong> ${new Date().toLocaleString('es-AR')}
    </div>

    ${solicitud.observaciones ? `
    <div class="info-box">
      <strong>Observaciones:</strong><br>
      ${solicitud.observaciones}
    </div>
    ` : ''}

    <a href="${process.env.FRONTEND_URL}/solicitudes-said/${solicitud.id}" class="button">
      Ver Solicitud
    </a>
  `;

  return await sendEmail({
    to: solicitud.email || 'federiconj@gmail.com',
    subject: `Solicitud Aprobada - ${solicitud.numero_solicitud}`,
    html: getHTMLTemplate('Solicitud Aprobada', content),
  });
};

/**
 * Email: Solicitud rechazada
 */
export const sendSolicitudRechazadaEmail = async (solicitud, auditor, motivo) => {
  const content = `
    <h2 class="title">Solicitud SAID Rechazada</h2>

    <div class="alert alert-danger">
      <strong>Solicitud Rechazada</strong><br>
      La solicitud ${solicitud.numero_solicitud} ha sido rechazada.
    </div>

    <div class="info-box">
      <strong>Número de Solicitud:</strong> ${solicitud.numero_solicitud}<br>
      <strong>Paciente:</strong> ${solicitud.apellido_afiliado}, ${solicitud.nombre_afiliado}<br>
      <strong>DNI:</strong> ${solicitud.dni_afiliado}<br>
      <strong>Rechazada por:</strong> ${auditor.nombre} ${auditor.apellido}<br>
      <strong>Fecha:</strong> ${new Date().toLocaleString('es-AR')}
    </div>

    <div class="alert alert-warning">
      <strong>Motivo del Rechazo:</strong><br>
      ${motivo}
    </div>

    <a href="${process.env.FRONTEND_URL}/solicitudes-said/${solicitud.id}" class="button">
      Ver Solicitud
    </a>
  `;

  return await sendEmail({
    to: solicitud.email || 'federiconj@gmail.com',
    subject: `Solicitud Rechazada - ${solicitud.numero_solicitud}`,
    html: getHTMLTemplate('Solicitud Rechazada', content),
  });
};

/**
 * Email: Solicitud observada
 */
export const sendSolicitudObservadaEmail = async (solicitud, auditor, observaciones) => {
  const content = `
    <h2 class="title">Solicitud SAID con Observaciones</h2>

    <div class="alert alert-warning">
      <strong>Solicitud Observada</strong><br>
      La solicitud ${solicitud.numero_solicitud} requiere correcciones.
    </div>

    <div class="info-box">
      <strong>Número de Solicitud:</strong> ${solicitud.numero_solicitud}<br>
      <strong>Paciente:</strong> ${solicitud.apellido_afiliado}, ${solicitud.nombre_afiliado}<br>
      <strong>DNI:</strong> ${solicitud.dni_afiliado}<br>
      <strong>Observada por:</strong> ${auditor.nombre} ${auditor.apellido}<br>
      <strong>Fecha:</strong> ${new Date().toLocaleString('es-AR')}
    </div>

    <div class="alert alert-info">
      <strong>Observaciones:</strong><br>
      ${observaciones}
    </div>

    <p>Por favor, revise las observaciones y realice las correcciones necesarias.</p>

    <a href="${process.env.FRONTEND_URL}/solicitudes-said/${solicitud.id}" class="button">
      Ver Solicitud
    </a>
  `;

  return await sendEmail({
    to: solicitud.email || 'federiconj@gmail.com',
    subject: `Solicitud con Observaciones - ${solicitud.numero_solicitud}`,
    html: getHTMLTemplate('Solicitud Observada', content),
  });
};

/**
 * Email: Nuevo paciente empadronado
 */
export const sendPacienteEmpadronadoEmail = async (paciente, usuario) => {
  const content = `
    <h2 class="title">Nuevo Paciente Empadronado</h2>

    <div class="alert alert-success">
      <strong>¡Paciente Registrado Exitosamente!</strong>
    </div>

    <div class="info-box">
      <strong>Nombre Completo:</strong> ${paciente.apellido}, ${paciente.nombre}<br>
      <strong>DNI:</strong> ${paciente.dni}<br>
      <strong>Fecha de Nacimiento:</strong> ${paciente.fecha_nacimiento ? new Date(paciente.fecha_nacimiento).toLocaleDateString('es-AR') : 'No especificada'}<br>
      <strong>Obra Social:</strong> ${paciente.obra_social || 'No especificada'}<br>
      <strong>Registrado por:</strong> ${usuario.nombre} ${usuario.apellido}
    </div>

    <p>El paciente ha sido empadronado correctamente en el sistema.</p>

    <a href="${process.env.FRONTEND_URL}/empadronamiento/${paciente.id}" class="button">
      Ver Paciente
    </a>
  `;

  return await sendEmail({
    to: paciente.email || 'federiconj@gmail.com',
    subject: `Nuevo Paciente Empadronado - ${paciente.apellido}, ${paciente.nombre}`,
    html: getHTMLTemplate('Paciente Empadronado', content),
  });
};

/**
 * Email: Solicitud asignada a auditor
 */
export const sendSolicitudAsignadaEmail = async (solicitud, auditor) => {
  const content = `
    <h2 class="title">Nueva Solicitud Asignada</h2>

    <div class="alert alert-info">
      <strong>Se le ha asignado una nueva solicitud para auditar</strong>
    </div>

    <div class="info-box">
      <strong>Número de Solicitud:</strong> ${solicitud.numero_solicitud}<br>
      <strong>Paciente:</strong> ${solicitud.apellido_afiliado}, ${solicitud.nombre_afiliado}<br>
      <strong>DNI:</strong> ${solicitud.dni_afiliado}<br>
      <strong>CUD:</strong> ${solicitud.cud_numero}<br>
      <strong>Fecha de Creación:</strong> ${new Date(solicitud.fecha_creacion).toLocaleString('es-AR')}
    </div>

    <p>Por favor, revise la solicitud y proceda con la auditoría correspondiente.</p>

    <a href="${process.env.FRONTEND_URL}/solicitudes-said/${solicitud.id}" class="button">
      Revisar Solicitud
    </a>
  `;

  return await sendEmail({
    to: auditor.email,
    subject: `Nueva Solicitud Asignada - ${solicitud.numero_solicitud}`,
    html: getHTMLTemplate('Solicitud Asignada', content),
  });
};

export default {
  sendEmail,
  sendSolicitudCreadaEmail,
  sendSolicitudAprobadaEmail,
  sendSolicitudRechazadaEmail,
  sendSolicitudObservadaEmail,
  sendPacienteEmpadronadoEmail,
  sendSolicitudAsignadaEmail,
};
