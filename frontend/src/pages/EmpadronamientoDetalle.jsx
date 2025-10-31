import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Descriptions,
  Tag,
  Button,
  Space,
  Timeline,
  Spin,
  message,
  Modal,
  Input,
  Divider,
  Typography,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { empadronamientoService } from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { TextArea } = Input;
const { Title } = Typography;

const EmpadronamientoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const [loading, setLoading] = useState(true);
  const [solicitud, setSolicitud] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [modalInput, setModalInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchSolicitud();
  }, [id]);

  const fetchSolicitud = async () => {
    try {
      setLoading(true);
      const response = await empadronamientoService.getById(id);
      setSolicitud(response.data.data);
    } catch (error) {
      message.error('Error al cargar solicitud');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (type) => {
    setModalType(type);
    setModalInput('');
    setModalVisible(true);
  };

  const confirmAction = async () => {
    try {
      setActionLoading(true);

      if (modalType === 'aprobar') {
        await empadronamientoService.aprobar(id);
        message.success('Solicitud aprobada exitosamente');
      } else if (modalType === 'rechazar') {
        if (!modalInput) {
          message.error('Debe ingresar un motivo');
          return;
        }
        await empadronamientoService.rechazar(id, { motivo: modalInput });
        message.success('Solicitud rechazada');
      } else if (modalType === 'observar') {
        if (!modalInput) {
          message.error('Debe ingresar observaciones');
          return;
        }
        await empadronamientoService.observar(id, { observaciones: modalInput });
        message.success('Observaciones registradas');
      }

      setModalVisible(false);
      fetchSolicitud();
    } catch (error) {
      message.error('Error al procesar la acción');
      console.error(error);
    } finally {
      setActionLoading(false);
    }
  };

  const getEstadoTag = (estado) => {
    const estadoConfig = {
      BORRADOR: { color: 'default', text: 'Borrador' },
      ENVIADO: { color: 'processing', text: 'Enviado' },
      EN_REVISION: { color: 'blue', text: 'En Revisión' },
      OBSERVADO: { color: 'warning', text: 'Observado' },
      APROBADO: { color: 'success', text: 'Aprobado' },
      RECHAZADO: { color: 'error', text: 'Rechazado' },
      CANCELADO: { color: 'default', text: 'Cancelado' },
    };

    const config = estadoConfig[estado] || { color: 'default', text: estado };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" />
      </div>
    );
  }

  if (!solicitud) {
    return <div>Solicitud no encontrada</div>;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/empadronamiento')}
          >
            Volver
          </Button>
          <Title level={2} className="!mb-0">
            Solicitud {solicitud.numero_solicitud}
          </Title>
          {getEstadoTag(solicitud.estado)}
        </Space>

        {/* Acciones del auditor */}
        {hasPermission('AUDITORIA_APROBAR') && solicitud.estado === 'EN_REVISION' && (
          <Space>
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => handleAction('aprobar')}
            >
              Aprobar
            </Button>
            <Button
              danger
              icon={<CloseCircleOutlined />}
              onClick={() => handleAction('rechazar')}
            >
              Rechazar
            </Button>
            <Button
              icon={<ExclamationCircleOutlined />}
              onClick={() => handleAction('observar')}
            >
              Observar
            </Button>
          </Space>
        )}
      </div>

      {/* Datos del Paciente */}
      <Card title="Datos del Paciente">
        <Descriptions bordered column={{ xs: 1, sm: 2, md: 3 }}>
          <Descriptions.Item label="Apellido y Nombre">
            {solicitud.paciente_apellido}, {solicitud.paciente_nombre}
          </Descriptions.Item>
          <Descriptions.Item label="DNI">{solicitud.paciente_dni}</Descriptions.Item>
          <Descriptions.Item label="N° Afiliado">
            {solicitud.paciente_numeroafiliado || '-'}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Datos del CUD */}
      <Card title="Certificado Único de Discapacidad (CUD)">
        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Número de CUD">
            {solicitud.cud_numero || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Fecha de Vencimiento">
            {solicitud.cud_fecha_vencimiento
              ? new Date(solicitud.cud_fecha_vencimiento).toLocaleDateString('es-AR')
              : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Plazo de Validez" span={2}>
            {solicitud.cud_plazo_validez || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Orientación Prestacional" span={2}>
            {solicitud.orientacion_prestacional || '-'}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Proveedor */}
      <Card title="Proveedor Solicitante">
        <Descriptions bordered>
          <Descriptions.Item label="Razón Social">
            {solicitud.proveedor_razon_social}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Observaciones */}
      {(solicitud.observaciones || solicitud.observaciones_auditor || solicitud.motivo_rechazo) && (
        <Card title="Observaciones">
          {solicitud.observaciones && (
            <>
              <strong>Observaciones del Proveedor:</strong>
              <p>{solicitud.observaciones}</p>
            </>
          )}

          {solicitud.observaciones_auditor && (
            <>
              <Divider />
              <strong>Observaciones del Auditor:</strong>
              <p className="text-orange-600">{solicitud.observaciones_auditor}</p>
            </>
          )}

          {solicitud.motivo_rechazo && (
            <>
              <Divider />
              <strong>Motivo de Rechazo:</strong>
              <p className="text-red-600">{solicitud.motivo_rechazo}</p>
            </>
          )}
        </Card>
      )}

      {/* Historial */}
      {solicitud.historial && solicitud.historial.length > 0 && (
        <Card title="Historial de Estados">
          <Timeline>
            {solicitud.historial.map((item, index) => (
              <Timeline.Item
                key={index}
                color={item.estado_nuevo === 'APROBADO' ? 'green' : 'blue'}
              >
                <p className="font-medium">
                  {item.estado_anterior || 'Creación'} → {item.estado_nuevo}
                </p>
                <p className="text-sm text-gray-500">
                  {item.usuario_nombre || 'Sistema'} -{' '}
                  {new Date(item.fecha_cambio).toLocaleString('es-AR')}
                </p>
                {item.comentario && (
                  <p className="text-sm italic">{item.comentario}</p>
                )}
              </Timeline.Item>
            ))}
          </Timeline>
        </Card>
      )}

      {/* Modal de acciones */}
      <Modal
        title={
          modalType === 'aprobar'
            ? 'Aprobar Solicitud'
            : modalType === 'rechazar'
            ? 'Rechazar Solicitud'
            : 'Observar Solicitud'
        }
        open={modalVisible}
        onOk={confirmAction}
        onCancel={() => setModalVisible(false)}
        confirmLoading={actionLoading}
        okText="Confirmar"
        cancelText="Cancelar"
      >
        {modalType === 'aprobar' && (
          <p>¿Está seguro que desea aprobar esta solicitud?</p>
        )}

        {modalType === 'rechazar' && (
          <div>
            <p className="mb-2">Ingrese el motivo del rechazo:</p>
            <TextArea
              rows={4}
              value={modalInput}
              onChange={(e) => setModalInput(e.target.value)}
              placeholder="Motivo del rechazo..."
            />
          </div>
        )}

        {modalType === 'observar' && (
          <div>
            <p className="mb-2">Ingrese las observaciones:</p>
            <TextArea
              rows={4}
              value={modalInput}
              onChange={(e) => setModalInput(e.target.value)}
              placeholder="Observaciones para el proveedor..."
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EmpadronamientoDetalle;
