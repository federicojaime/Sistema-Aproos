import { query as dbQuery } from '../config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Subir adjuntos para una solicitud SAID
 */
export const subirAdjuntos = async (req, res) => {
  try {
    const { id } = req.params; // id_solicitud
    const { tipo_documento, observaciones } = req.body;
    const userId = req.user.id_usuario || req.user.id;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No se recibió ningún archivo',
      });
    }

    // Verificar que la solicitud existe
    const solicitud = await dbQuery(
      'SELECT id_solicitud FROM sist_solicitudes_said WHERE id_solicitud = ?',
      [id]
    );

    if (solicitud.length === 0) {
      // Eliminar archivo subido
      fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: 'Solicitud no encontrada',
      });
    }

    // Guardar información del adjunto en la base de datos
    const result = await dbQuery(
      `INSERT INTO sist_solicitudes_adjuntos
       (id_solicitud, tipo_documento, nombre_archivo, nombre_original, ruta_archivo, mime_type, tamanio, observaciones, id_usuario_subida)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        tipo_documento,
        req.file.filename,
        req.file.originalname,
        req.file.path,
        req.file.mimetype,
        req.file.size,
        observaciones || null,
        userId
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Archivo subido exitosamente',
      data: {
        id_adjunto: result.insertId,
        nombre_original: req.file.originalname,
        tipo_documento,
        tamanio: req.file.size,
      },
    });
  } catch (error) {
    console.error('Error al subir adjunto:', error);
    // Eliminar archivo si hubo error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: 'Error al subir archivo',
      error: error.message,
    });
  }
};

/**
 * Obtener adjuntos de una solicitud
 */
export const getAdjuntos = async (req, res) => {
  try {
    const { id } = req.params; // id_solicitud

    const adjuntos = await dbQuery(
      `SELECT
        a.id_adjunto,
        a.tipo_documento,
        a.nombre_original,
        a.mime_type,
        a.tamanio,
        a.observaciones,
        a.fecha_subida,
        CONCAT(u.nombre, ' ', u.apellido) as subido_por
      FROM sist_solicitudes_adjuntos a
      LEFT JOIN sist_usuarios u ON a.id_usuario_subida = u.id_usuario
      WHERE a.id_solicitud = ?
      ORDER BY a.fecha_subida DESC`,
      [id]
    );

    res.json({
      success: true,
      data: adjuntos,
    });
  } catch (error) {
    console.error('Error al obtener adjuntos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener adjuntos',
      error: error.message,
    });
  }
};

/**
 * Descargar un adjunto
 */
export const descargarAdjunto = async (req, res) => {
  try {
    const { id } = req.params; // id_adjunto

    const adjunto = await dbQuery(
      'SELECT * FROM sist_solicitudes_adjuntos WHERE id_adjunto = ?',
      [id]
    );

    if (adjunto.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Adjunto no encontrado',
      });
    }

    const file = adjunto[0];

    // Verificar que el archivo existe
    if (!fs.existsSync(file.ruta_archivo)) {
      return res.status(404).json({
        success: false,
        message: 'Archivo no encontrado en el servidor',
      });
    }

    // Enviar el archivo
    res.download(file.ruta_archivo, file.nombre_original);
  } catch (error) {
    console.error('Error al descargar adjunto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al descargar archivo',
      error: error.message,
    });
  }
};

/**
 * Eliminar un adjunto
 */
export const eliminarAdjunto = async (req, res) => {
  try {
    const { id } = req.params; // id_adjunto
    const userId = req.user.id_usuario || req.user.id;

    const adjunto = await dbQuery(
      'SELECT * FROM sist_solicitudes_adjuntos WHERE id_adjunto = ?',
      [id]
    );

    if (adjunto.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Adjunto no encontrado',
      });
    }

    const file = adjunto[0];

    // Verificar que el usuario es quien subió el archivo o es admin
    const userRoles = req.user.roles || [];
    const isAdmin = userRoles.includes('SUPER_ADMIN');
    const isOwner = file.id_usuario_subida === userId;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permiso para eliminar este archivo',
      });
    }

    // Eliminar archivo físico
    if (fs.existsSync(file.ruta_archivo)) {
      fs.unlinkSync(file.ruta_archivo);
    }

    // Eliminar registro de BD
    await dbQuery(
      'DELETE FROM sist_solicitudes_adjuntos WHERE id_adjunto = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Archivo eliminado exitosamente',
    });
  } catch (error) {
    console.error('Error al eliminar adjunto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar archivo',
      error: error.message,
    });
  }
};
