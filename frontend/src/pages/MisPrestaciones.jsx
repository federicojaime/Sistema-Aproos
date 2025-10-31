import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Space,
  Typography,
  message,
  Modal,
  Spin,
  Descriptions,
  Statistic,
  Row,
  Col,
  Alert,
  QRCode,
} from 'antd';
import {
  FileTextOutlined,
  QrcodeOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CopyOutlined,
} from '@ant-design/icons';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { Title, Text } = Typography;

const MisPrestaciones = () => {
  const user = useAuthStore((state) => state.user);
  const [prestaciones, setPrestaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [tokenGenerado, setTokenGenerado] = useState(null);
  const [generandoToken, setGenerandoToken] = useState(false);

  useEffect(() => {
    cargarPrestaciones();
  }, []);

  const cargarPrestaciones = async () => {
    try {
      setLoading(true);

      // Aquí asumo que el DNI del paciente está en el user
      // Ajustá según tu estructura de datos
      const dniAfiliado = user?.dni || user?.dni_afiliado;

      if (!dniAfiliado) {
        message.error('No se encontró el DNI del afiliado');
        return;
      }

      const response = await api.get('/tokens-prestaciones/mis-prestaciones', {
        params: { dni_afiliado: dniAfiliado }
      });

      if (response.data.success) {
        setPrestaciones(response.data.data);
      }
    } catch (error) {
      console.error('Error al cargar prestaciones:', error);
      message.error('Error al cargar prestaciones: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerarToken = async (prestacion) => {
    try {
      setGenerandoToken(true);

      const dniAfiliado = user?.dni || user?.dni_afiliado;

      const response = await api.post('/tokens-prestaciones/generar', {
        id_solicitud_prestacion: prestacion.id_solicitud_prestacion,
        dni_afiliado: dniAfiliado,
        minutos_validez: 30 // 30 minutos de validez
      });

      if (response.data.success) {
        setTokenGenerado({
          ...response.data.data,
          prestacion_descripcion: prestacion.descripcion_prestacion,
          prestacion_codigo: prestacion.codigo_prestacion,
        });
        setModalVisible(true);
        message.success('Token generado exitosamente');

        // Recargar prestaciones para actualizar tokens activos
        cargarPrestaciones();
      }
    } catch (error) {
      console.error('Error al generar token:', error);
      message.error(error.response?.data?.message || 'Error al generar token');
    } finally {
      setGenerandoToken(false);
    }
  };

  const copiarToken = () => {
    if (tokenGenerado?.token) {
      navigator.clipboard.writeText(tokenGenerado.token);
      message.success('Token copiado al portapapeles');
    }
  };

  const columns = [
    {
      title: 'Solicitud',
      dataIndex: 'numero_solicitud',
      key: 'numero_solicitud',
      width: 150,
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: 'Prestación',
      key: 'prestacion',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{record.codigo_prestacion}</Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.descripcion_prestacion}
          </Text>
        </Space>
      )
    },
    {
      title: 'Prestador',
      dataIndex: 'nombre_prestador',
      key: 'nombre_prestador',
      render: (text) => text || <Text type="secondary">Sin prestador asignado</Text>
    },
    {
      title: 'Autorizadas',
      dataIndex: 'cantidad_autorizada',
      key: 'cantidad_autorizada',
      width: 100,
      align: 'center',
      render: (cantidad) => (
        <Tag color="blue" style={{ fontSize: '14px', fontWeight: 600 }}>
          {cantidad}
        </Tag>
      )
    },
    {
      title: 'Consumidas',
      dataIndex: 'cantidad_consumida',
      key: 'cantidad_consumida',
      width: 100,
      align: 'center',
      render: (cantidad) => (
        <Tag color={cantidad > 0 ? 'green' : 'default'} style={{ fontSize: '14px', fontWeight: 600 }}>
          {cantidad || 0}
        </Tag>
      )
    },
    {
      title: 'Disponibles',
      dataIndex: 'cantidad_disponible',
      key: 'cantidad_disponible',
      width: 100,
      align: 'center',
      render: (cantidad) => (
        <Tag color={cantidad > 0 ? 'cyan' : 'default'} style={{ fontSize: '14px', fontWeight: 600 }}>
          {cantidad}
        </Tag>
      )
    },
    {
      title: 'Tokens Activos',
      dataIndex: 'tokens_activos',
      key: 'tokens_activos',
      width: 120,
      align: 'center',
      render: (tokens) => (
        tokens > 0 ? (
          <Tag icon={<ClockCircleOutlined />} color="warning">
            {tokens} activo{tokens > 1 ? 's' : ''}
          </Tag>
        ) : (
          <Tag color="default">Sin tokens</Tag>
        )
      )
    },
    {
      title: 'Acción',
      key: 'accion',
      width: 150,
      align: 'center',
      render: (_, record) => (
        <Button
          type="primary"
          icon={<QrcodeOutlined />}
          onClick={() => handleGenerarToken(record)}
          disabled={record.tokens_activos > 0 || record.cantidad_disponible === 0}
          loading={generandoToken}
        >
          Generar Token
        </Button>
      )
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card>
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <Title level={3} style={{ margin: 0 }}>
              <FileTextOutlined /> Mis Prestaciones Aprobadas
            </Title>
            <Text type="secondary">
              Genera tokens para consumir tus prestaciones aprobadas. Cada token es válido por 30 minutos.
            </Text>
          </Space>
        </Card>

        <Alert
          message="Instrucciones"
          description={
            <Space direction="vertical" size={4}>
              <Text>1. Genera un token cuando estés listo para usar la prestación</Text>
              <Text>2. El token es válido por 30 minutos desde su generación</Text>
              <Text>3. Solo puedes tener un token activo por prestación a la vez</Text>
              <Text>4. Comparte el código del token con tu prestador para validar el consumo</Text>
            </Space>
          }
          type="info"
          showIcon
        />

        <Card>
          <Table
            columns={columns}
            dataSource={prestaciones}
            loading={loading}
            rowKey="id_solicitud_prestacion"
            pagination={{
              pageSize: 10,
              showTotal: (total) => `Total ${total} prestaciones`,
            }}
            locale={{
              emptyText: 'No tienes prestaciones aprobadas disponibles'
            }}
          />
        </Card>
      </Space>

      {/* Modal del Token Generado */}
      <Modal
        title={
          <Space>
            <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '24px' }} />
            <span>Token Generado Exitosamente</span>
          </Space>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setModalVisible(false)}>
            Cerrar
          </Button>
        ]}
        width={600}
      >
        {tokenGenerado && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Alert
              message="Token válido por 30 minutos"
              description="Comparte este código con tu prestador para validar el consumo de la prestación"
              type="success"
              showIcon
            />

            <Card
              style={{
                background: '#f0f5ff',
                textAlign: 'center',
                border: '2px dashed #1890ff'
              }}
            >
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <Text type="secondary">Código del Token</Text>
                <Title
                  level={1}
                  copyable={{
                    text: tokenGenerado.token,
                    onCopy: () => message.success('Token copiado')
                  }}
                  style={{
                    margin: 0,
                    letterSpacing: '8px',
                    fontSize: '48px',
                    color: '#1890ff'
                  }}
                >
                  {tokenGenerado.token}
                </Title>
                <Button
                  type="primary"
                  icon={<CopyOutlined />}
                  onClick={copiarToken}
                  size="large"
                >
                  Copiar Código
                </Button>
              </Space>
            </Card>

            <Row gutter={16}>
              <Col span={12}>
                <Card size="small">
                  <Statistic
                    title="Código Prestación"
                    value={tokenGenerado.prestacion_codigo}
                    valueStyle={{ fontSize: '16px' }}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small">
                  <Statistic
                    title="Disponibles"
                    value={tokenGenerado.prestacion.cantidad_disponible}
                    valueStyle={{ color: '#1BA39C' }}
                  />
                </Card>
              </Col>
            </Row>

            <Descriptions bordered size="small">
              <Descriptions.Item label="Prestación" span={3}>
                {tokenGenerado.prestacion.descripcion}
              </Descriptions.Item>
              <Descriptions.Item label="Válido hasta" span={3}>
                <Text strong>
                  {new Date(tokenGenerado.fecha_expiracion).toLocaleString('es-AR')}
                </Text>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ textAlign: 'center' }}>
              <QRCode value={tokenGenerado.token} size={200} />
              <br />
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Código QR para escanear
              </Text>
            </div>
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default MisPrestaciones;
