import db from '../config/database.js';
import pkg from 'nodemailer';
const { createTransport } = pkg;

/**
 * Servicio para procesar y enviar notificaciones por email
 */

// Configurar transportador de email
const createTransporter = () => {
  const port = parseInt(process.env.SMTP_PORT || '587');
  return createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: port,
    secure: port === 465, // true para 465, false para otros puertos
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

/**
 * Procesar cola de notificaciones pendientes
 */
export const procesarNotificacionesPendientes = async () => {
  const connection = await db.getConnection();

  try {
    // Obtener notificaciones pendientes
    const [notificaciones] = await connection.query(`
      SELECT *
      FROM sist_notificaciones_prestaciones
      WHERE enviado = FALSE
        AND intentos_envio < 3
      ORDER BY fecha_creacion ASC
      LIMIT 10
    `);

    console.log(`📧 Procesando ${notificaciones.length} notificaciones pendientes...`);

    for (const notif of notificaciones) {
      try {
        await enviarEmail(notif, connection);
      } catch (error) {
        console.error(`Error al procesar notificación ${notif.id_notificacion}:`, error);
      }
    }

    return {
      procesadas: notificaciones.length,
      timestamp: new Date()
    };

  } catch (error) {
    console.error('Error al procesar notificaciones:', error);
    throw error;
  } finally {
    connection.release();
  }
};

/**
 * Enviar email individual
 */
const enviarEmail = async (notificacion, connection) => {
  try {
    // Verificar que hay configuración de email
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn('⚠️  Configuración de SMTP no encontrada. Email no enviado.');

      // Marcar como enviado en desarrollo para testing
      if (process.env.NODE_ENV === 'development') {
        await connection.query(
          `UPDATE sist_notificaciones_prestaciones
           SET enviado = TRUE, fecha_envio = NOW()
           WHERE id_notificacion = ?`,
          [notificacion.id_notificacion]
        );
        console.log(`✅ Notificación ${notificacion.id_notificacion} marcada como enviada (modo desarrollo)`);
      }

      return;
    }

    const transporter = createTransporter();

    // Configurar email
    const mailOptions = {
      from: `"APROOS - Sistema de Gestión" <${process.env.SMTP_USER}>`,
      to: notificacion.email_destinatario,
      subject: notificacion.asunto,
      text: notificacion.mensaje,
      html: generarHTMLEmail(notificacion),
    };

    // Enviar email
    const info = await transporter.sendMail(mailOptions);

    // Marcar como enviado
    await connection.query(
      `UPDATE sist_notificaciones_prestaciones
       SET enviado = TRUE, fecha_envio = NOW()
       WHERE id_notificacion = ?`,
      [notificacion.id_notificacion]
    );

    console.log(`✅ Email enviado a ${notificacion.email_destinatario} - ID: ${info.messageId}`);

  } catch (error) {
    // Incrementar contador de intentos y guardar error
    await connection.query(
      `UPDATE sist_notificaciones_prestaciones
       SET intentos_envio = intentos_envio + 1, ultimo_error = ?
       WHERE id_notificacion = ?`,
      [error.message, notificacion.id_notificacion]
    );

    console.error(`❌ Error al enviar email ${notificacion.id_notificacion}:`, error.message);
    throw error;
  }
};

/**
 * Generar HTML del email con diseño profesional
 */
const generarHTMLEmail = (notificacion) => {
  const estilos = `
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      background-color: #f5f8fa;
      margin: 0;
      padding: 20px;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 10px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #1BA39C 0%, #148F89 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
    }
    .content {
      padding: 30px;
    }
    .badge {
      display: inline-block;
      background: #1BA39C;
      color: white;
      padding: 6px 12px;
      border-radius: 4px;
      font-weight: 600;
      font-size: 14px;
      margin: 10px 0;
    }
    .info-box {
      background: #f0f5ff;
      border-left: 4px solid #1BA39C;
      padding: 15px;
      margin: 15px 0;
      border-radius: 4px;
    }
    .footer {
      background: #f5f8fa;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #8c8c8c;
      border-top: 2px solid #1BA39C;
    }
    .button {
      display: inline-block;
      background: linear-gradient(135deg, #1BA39C 0%, #148F89 100%);
      color: white !important;
      padding: 16px 40px;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 700;
      font-size: 16px;
      margin: 20px 0;
      text-align: center;
      box-shadow: 0 4px 15px rgba(27, 163, 156, 0.4);
      transition: all 0.3s ease;
    }
    .button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(27, 163, 156, 0.6);
    }
    .button-container {
      text-align: center;
      margin: 30px 0;
    }
  `;

  let contenidoHTML = '';

  switch (notificacion.tipo_notificacion) {
    case 'APROBACION':
      // Extraer el link del mensaje
      const linkMatch = notificacion.mensaje.match(/(http:\/\/[^\s]+)/);
      const link = linkMatch ? linkMatch[1] : '';

      // Eliminar el link del mensaje para no mostrarlo como texto
      const mensajeSinLink = notificacion.mensaje.replace(/(Para generar[\s\S]*?APROOS)/, '');

      contenidoHTML = `
        <div class="badge">✓ Prestación Aprobada</div>
        <div class="info-box">
          ${mensajeSinLink.replace(/\n/g, '<br>')}
        </div>

        <div class="button-container">
          <a href="${link}" class="button" style="color: white; text-decoration: none;">
            🎫 GENERAR TOKEN AHORA
          </a>
        </div>

        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <strong>📋 Instrucciones:</strong><br>
          1️⃣ Haga clic en el botón de arriba<br>
          2️⃣ Ingrese su DNI para verificar su identidad<br>
          3️⃣ Se generará un código de 6 caracteres válido por 30 minutos<br>
          4️⃣ Comparta ese código con su prestador
        </div>

        <p style="font-size: 12px; color: #666; text-align: center;">
          <strong>⚠️ Importante:</strong> El token solo puede usarse una vez y expira en 30 minutos
        </p>
      `;
      break;

    case 'TOKEN_GENERADO':
      contenidoHTML = `
        <div class="badge">🔐 Token Generado</div>
        <div class="info-box">
          ${notificacion.mensaje.replace(/\n/g, '<br>')}
        </div>
        <p><strong>Importante:</strong> El token expira en 30 minutos.</p>
      `;
      break;

    case 'TOKEN_USADO':
      contenidoHTML = `
        <div class="badge">✓ Prestación Consumida</div>
        <div class="info-box">
          ${notificacion.mensaje.replace(/\n/g, '<br>')}
        </div>
      `;
      break;

    case 'TOKEN_EXPIRADO':
      contenidoHTML = `
        <div class="badge">⚠ Token Expirado</div>
        <div class="info-box">
          ${notificacion.mensaje.replace(/\n/g, '<br>')}
        </div>
        <p>Puede generar un nuevo token desde el sistema.</p>
      `;
      break;

    default:
      contenidoHTML = `<div class="info-box">${notificacion.mensaje.replace(/\n/g, '<br>')}</div>`;
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>${estilos}</style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>APROOS</h1>
          <p style="margin: 5px 0 0 0; opacity: 0.9;">Sistema de Gestión de Prestaciones</p>
        </div>
        <div class="content">
          <h2 style="color: #1BA39C; margin-top: 0;">${notificacion.asunto}</h2>
          ${contenidoHTML}
        </div>
        <div class="footer">
          <p>APROOS © ${new Date().getFullYear()} - Sistema de Gestión de Empadronamiento y Auditoría</p>
          <p>Este es un email automático, por favor no responder.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Iniciar procesamiento periódico de notificaciones
 */
export const iniciarProcesamientoAutomatico = (intervaloMinutos = 5) => {
  console.log(`📧 Servicio de notificaciones iniciado (intervalo: ${intervaloMinutos} minutos)`);

  // Procesar inmediatamente al iniciar
  procesarNotificacionesPendientes();

  // Procesar cada X minutos
  setInterval(() => {
    procesarNotificacionesPendientes();
  }, intervaloMinutos * 60 * 1000);
};

export default {
  procesarNotificacionesPendientes,
  iniciarProcesamientoAutomatico
};
