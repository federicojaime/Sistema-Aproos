import Paciente from '../models/Paciente.js';

/**
 * Buscar paciente por DNI
 */
export const buscarPorDNI = async (req, res) => {
  try {
    const { dni } = req.params;

    if (!dni || dni.length < 7) {
      return res.status(400).json({
        success: false,
        message: 'DNI inválido',
      });
    }

    // APROOS siempre usa obra social ID 12
    const paciente = await Paciente.findByDNI(dni, 12);

    if (!paciente) {
      return res.status(404).json({
        success: false,
        message: 'Paciente no encontrado',
      });
    }

    res.json({
      success: true,
      data: paciente,
    });
  } catch (error) {
    console.error('Error al buscar paciente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al buscar paciente',
      error: error.message,
    });
  }
};

/**
 * Buscar pacientes por término de búsqueda
 */
export const buscarPacientes = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'El término de búsqueda debe tener al menos 2 caracteres',
      });
    }

    // APROOS siempre usa obra social ID 12
    const pacientes = await Paciente.search(q, 12, parseInt(limit));

    res.json({
      success: true,
      data: pacientes,
    });
  } catch (error) {
    console.error('Error al buscar pacientes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al buscar pacientes',
      error: error.message,
    });
  }
};

/**
 * Crear nuevo paciente
 */
export const crearPaciente = async (req, res) => {
  try {
    const pacienteData = {
      ...req.body,
      id_obra_social: 12, // APROOS siempre usa obra social ID 12
    };

    // Validar DNI único
    const existente = await Paciente.findByDNI(pacienteData.dni, 12);
    if (existente) {
      return res.status(409).json({
        success: false,
        message: 'Ya existe un paciente con ese DNI',
      });
    }

    const paciente = await Paciente.create(pacienteData);

    res.status(201).json({
      success: true,
      message: 'Paciente creado exitosamente',
      data: paciente,
    });
  } catch (error) {
    console.error('Error al crear paciente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear paciente',
      error: error.message,
    });
  }
};

/**
 * Actualizar paciente
 */
export const actualizarPaciente = async (req, res) => {
  try {
    const { id } = req.params;

    const paciente = await Paciente.update(id, req.body);

    if (!paciente) {
      return res.status(404).json({
        success: false,
        message: 'Paciente no encontrado',
      });
    }

    res.json({
      success: true,
      message: 'Paciente actualizado exitosamente',
      data: paciente,
    });
  } catch (error) {
    console.error('Error al actualizar paciente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar paciente',
      error: error.message,
    });
  }
};
