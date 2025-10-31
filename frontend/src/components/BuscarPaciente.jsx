import { useState } from 'react';
import { Input, Button, Card, Descriptions, message, Spin, Alert } from 'antd';
import { SearchOutlined, UserAddOutlined } from '@ant-design/icons';
import api from '../config/api';

const BuscarPaciente = ({ onPacienteSeleccionado }) => {
  const [dni, setDni] = useState('');
  const [loading, setLoading] = useState(false);
  const [paciente, setPaciente] = useState(null);
  const [error, setError] = useState(null);

  const buscarPaciente = async () => {
    if (!dni || dni.length < 7) {
      message.warning('Ingrese un DNI válido (mínimo 7 dígitos)');
      return;
    }

    setLoading(true);
    setError(null);
    setPaciente(null);

    try {
      const response = await api.get(`/pacientes/dni/${dni}`);
      const pacienteData = response.data.data;
      setPaciente(pacienteData);

      // Calcular edad si no viene del backend
      if (!pacienteData.edad && pacienteData.fecha_nacimiento) {
        const hoy = new Date();
        const nacimiento = new Date(pacienteData.fecha_nacimiento);
        let edad = hoy.getFullYear() - nacimiento.getFullYear();
        const mesActual = hoy.getMonth();
        const mesNacimiento = nacimiento.getMonth();
        if (mesActual < mesNacimiento || (mesActual === mesNacimiento && hoy.getDate() < nacimiento.getDate())) {
          edad--;
        }
        pacienteData.edad = edad;
      }

      onPacienteSeleccionado(pacienteData);
      message.success('Paciente encontrado');
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Paciente no encontrado. Verifique el DNI o cree un nuevo registro.');
      } else {
        setError(err.response?.data?.message || 'Error al buscar paciente');
      }
      setPaciente(null);
      onPacienteSeleccionado(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      buscarPaciente();
    }
  };

  return (
    <Card
      title="Buscar Paciente"
      /*extra={
        <Button
          type="link"
          icon={<UserAddOutlined />}
          onClick={() => {
            // TODO: Abrir modal para crear nuevo paciente
            message.info('Funcionalidad de crear paciente próximamente');
          }}
        >
          Crear Nuevo
        </Button>
      }*/
    >
      <div style={{ marginBottom: 16 }}>
        <Input.Group compact style={{ display: 'flex' }}>
          <Input
            placeholder="Ingrese DNI del paciente"
            value={dni}
            onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))}
            onKeyPress={handleKeyPress}
            maxLength={8}
            style={{ flex: 1 }}
            size="large"
            disabled={loading}
          />
          <Button
            type="primary"
            icon={<SearchOutlined />}
            onClick={buscarPaciente}
            loading={loading}
            size="large"
          >
            Buscar
          </Button>
        </Input.Group>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <Spin tip="Buscando paciente..." />
        </div>
      )}

      {error && !loading && (
        <Alert
          message="Paciente no encontrado"
          description={error}
          type="warning"
          showIcon
          closable
          onClose={() => setError(null)}
        />
      )}

      {paciente && !loading && (
        <Card
          type="inner"
          title="Datos del Paciente"
          style={{ backgroundColor: '#f0f9ff', borderColor: '#1BA39C' }}
        >
          <Descriptions column={2} size="small" bordered>
            <Descriptions.Item label="Apellido y Nombre" span={2}>
              <strong>{paciente.apellido}, {paciente.nombre}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="DNI">
              {paciente.dni}
            </Descriptions.Item>
            <Descriptions.Item label="N° Afiliado">
              {paciente.numero_afiliado || 'Sin número'}
            </Descriptions.Item>
            <Descriptions.Item label="Fecha de Nacimiento">
              {paciente.fecha_nacimiento ? new Date(paciente.fecha_nacimiento).toLocaleDateString('es-AR') : 'No registrada'}
            </Descriptions.Item>
            <Descriptions.Item label="Edad">
              {paciente.edad ? `${paciente.edad} años` : 'No calculada'}
            </Descriptions.Item>
            <Descriptions.Item label="Dirección" span={2}>
              {paciente.direccion_completa || 'No registrada'}
            </Descriptions.Item>
            <Descriptions.Item label="Localidad">
              {paciente.localidad || 'No registrada'}
            </Descriptions.Item>
            <Descriptions.Item label="Teléfono">
              {paciente.telefono || 'No registrado'}
            </Descriptions.Item>
            <Descriptions.Item label="Email" span={2}>
              {paciente.email || 'No registrado'}
            </Descriptions.Item>
            <Descriptions.Item label="Obra Social" span={2}>
              {paciente.obra_social_nombre || paciente.obra_social_sigla || 'No registrada'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      )}
    </Card>
  );
};

export default BuscarPaciente;
