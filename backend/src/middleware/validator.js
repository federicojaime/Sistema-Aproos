import { body, param, query, validationResult } from 'express-validator';

/**
 * Middleware para procesar resultados de validación
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Errores de validación',
      errors: errors.array()
    });
  }

  next();
};

/**
 * Validaciones para autenticación
 */
export const validateLogin = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('El usuario es requerido'),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida'),
  validate
];

/**
 * Validaciones para crear usuario
 */
export const validateCreateUser = [
  body('id_obra_social')
    .isInt({ min: 1 })
    .withMessage('ID de obra social inválido'),
  body('username')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('El usuario debe tener entre 3 y 100 caracteres')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('El usuario solo puede contener letras, números y guiones bajos'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ max: 100 })
    .withMessage('El nombre no puede exceder 100 caracteres'),
  body('apellido')
    .trim()
    .notEmpty()
    .withMessage('El apellido es requerido')
    .isLength({ max: 100 })
    .withMessage('El apellido no puede exceder 100 caracteres'),
  body('dni')
    .optional()
    .trim()
    .isLength({ min: 7, max: 8 })
    .withMessage('DNI inválido'),
  body('telefono')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Teléfono inválido'),
  validate
];

/**
 * Validaciones para crear empadronamiento
 */
export const validateCreateEmpadronamiento = [
  body('id_paciente')
    .isInt({ min: 1 })
    .withMessage('ID de paciente inválido'),
  body('cud_numero')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Número de CUD inválido'),
  body('cud_fecha_vencimiento')
    .optional()
    .isISO8601()
    .withMessage('Fecha de vencimiento de CUD inválida'),
  body('orientacion_prestacional')
    .optional()
    .trim(),
  validate
];

/**
 * Validaciones para actualizar estado de empadronamiento
 */
export const validateUpdateEstado = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de empadronamiento inválido'),
  body('estado')
    .isIn(['BORRADOR', 'ENVIADO', 'EN_REVISION', 'OBSERVADO', 'APROBADO', 'RECHAZADO', 'CANCELADO'])
    .withMessage('Estado inválido'),
  body('comentario')
    .optional()
    .trim(),
  validate
];

/**
 * Validaciones para buscar paciente
 */
export const validateSearchPaciente = [
  query('search')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('El término de búsqueda debe tener al menos 2 caracteres'),
  query('dni')
    .optional()
    .trim()
    .isNumeric()
    .withMessage('DNI debe ser numérico'),
  validate
];

/**
 * Validación de ID en parámetros
 */
export const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID inválido'),
  validate
];

/**
 * Validaciones para asignar rol
 */
export const validateAssignRole = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de usuario inválido'),
  body('id_rol')
    .isInt({ min: 1 })
    .withMessage('ID de rol inválido'),
  validate
];

/**
 * Validaciones para aprobar/rechazar solicitud
 */
export const validateResolverSolicitud = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID de empadronamiento inválido'),
  body('motivo')
    .if(body('accion').equals('rechazar'))
    .notEmpty()
    .withMessage('El motivo es requerido para rechazar'),
  body('observaciones')
    .if(body('accion').equals('observar'))
    .notEmpty()
    .withMessage('Las observaciones son requeridas'),
  validate
];
