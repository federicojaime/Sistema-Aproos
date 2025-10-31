/**
 * Middleware global de manejo de errores
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Error de validación de express-validator
  if (err.array) {
    return res.status(400).json({
      success: false,
      message: 'Errores de validación',
      errors: err.array()
    });
  }

  // Error de MySQL
  if (err.code) {
    switch (err.code) {
      case 'ER_DUP_ENTRY':
        return res.status(409).json({
          success: false,
          message: 'El registro ya existe',
          error: err.sqlMessage
        });

      case 'ER_NO_REFERENCED_ROW_2':
        return res.status(400).json({
          success: false,
          message: 'Referencia inválida a otra tabla',
          error: err.sqlMessage
        });

      case 'ER_ROW_IS_REFERENCED_2':
        return res.status(400).json({
          success: false,
          message: 'No se puede eliminar porque está siendo referenciado',
          error: err.sqlMessage
        });

      default:
        return res.status(500).json({
          success: false,
          message: 'Error de base de datos',
          error: process.env.NODE_ENV === 'development' ? err.sqlMessage : 'Error interno'
        });
    }
  }

  // Error genérico
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';

  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

/**
 * Middleware para rutas no encontradas
 */
export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.originalUrl}`
  });
};
