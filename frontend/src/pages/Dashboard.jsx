import { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Typography,
  Space,
  Tag,
  Table,
  Button,
  Spin,
  Progress,
} from 'antd';
import {
  FileTextOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  ExclamationCircleOutlined,
  DollarOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { Title, Text } = Typography;

const Dashboard = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [estadisticasSAID, setEstadisticasSAID] = useState(null);
  const [solicitudesRecientes, setSolicitudesRecientes] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Obtener estadísticas SAID
      const statsResponse = await api.get('/solicitudes-said/estadisticas');
      setEstadisticasSAID(statsResponse.data.data);

      // Obtener solicitudes recientes
      const solicitudesResponse = await api.get('/solicitudes-said?limit=5');
      setSolicitudesRecientes(solicitudesResponse.data.data);
    } catch (error) {
      console.error('Error al cargar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEstadoTag = (estado) => {
    const estadoConfig = {
      PENDIENTE: { color: 'orange', text: 'Pendiente' },
      EN_REVISION: { color: 'blue', text: 'En Revisión' },
      APROBADA: { color: 'green', text: 'Aprobada' },
      RECHAZADA: { color: 'red', text: 'Rechazada' },
      OBSERVADA: { color: 'purple', text: 'Observada' },
    };

    const config = estadoConfig[estado] || { color: 'default', text: estado };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns = [
    {
      title: 'N° Solicitud',
      dataIndex: 'numero_solicitud',
      key: 'numero_solicitud',
      render: (text) => <Text strong style={{ color: '#1BA39C' }}>{text}</Text>,
    },
    {
      title: 'Paciente',
      key: 'paciente',
      render: (_, record) => (
        <div>
          <div>{record.apellido_afiliado}, {record.nombre_afiliado}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>DNI: {record.dni_afiliado}</Text>
        </div>
      ),
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      render: (estado) => getEstadoTag(estado),
    },
    {
      title: 'Fecha',
      dataIndex: 'fecha_creacion',
      key: 'fecha_creacion',
      render: (fecha) => new Date(fecha).toLocaleDateString('es-AR'),
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/solicitudes-said/${record.id_solicitud}`)}
        >
          Ver
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '400px' }}>
        <Spin size="large" />
      </div>
    );
  }

  const tasaAprobacion = estadisticasSAID?.total > 0
    ? ((estadisticasSAID.aprobadas / estadisticasSAID.total) * 100).toFixed(1)
    : 0;

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Dashboard</Title>
        <Text type="secondary">
          Bienvenido/a, {user?.nombre} {user?.apellido}
        </Text>
      </div>

      {/* Estadísticas Principales */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total de Solicitudes"
              value={estadisticasSAID?.total || 0}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#1BA39C' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Pendientes"
              value={estadisticasSAID?.pendientes || 0}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="En Revisión"
              value={estadisticasSAID?.en_revision || 0}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Aprobadas"
              value={estadisticasSAID?.aprobadas || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Segunda fila de estadísticas */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Rechazadas"
              value={estadisticasSAID?.rechazadas || 0}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Observadas"
              value={estadisticasSAID?.observadas || 0}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card>
            <div>
              <Text type="secondary">Tasa de Aprobación</Text>
              <div style={{ marginTop: 8 }}>
                <Progress
                  percent={parseFloat(tasaAprobacion)}
                  strokeColor="#52c41a"
                  format={(percent) => `${percent}%`}
                />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Distribución y Resumen */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Distribución por Estado" style={{ height: '100%' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>Borrador</Text>
                <Tag color="default">0</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>Enviado</Text>
                <Tag color="orange">{estadisticasSAID?.pendientes || 0}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>En Revisión</Text>
                <Tag color="blue">{estadisticasSAID?.en_revision || 0}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>Observado</Text>
                <Tag color="purple">{estadisticasSAID?.observadas || 0}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>Aprobado</Text>
                <Tag color="green">{estadisticasSAID?.aprobadas || 0}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>Rechazado</Text>
                <Tag color="red">{estadisticasSAID?.rechazadas || 0}</Tag>
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="Resumen" style={{ height: '100%' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div>
                <Text type="secondary">Pendientes de Acción</Text>
                <div style={{ marginTop: 8 }}>
                  <Statistic
                    value={(estadisticasSAID?.pendientes || 0) + (estadisticasSAID?.en_revision || 0) + (estadisticasSAID?.observadas || 0)}
                    valueStyle={{ fontSize: '32px', color: '#fa8c16' }}
                    suffix={<Text type="secondary" style={{ fontSize: 14 }}>solicitudes</Text>}
                  />
                </div>
              </div>

              <div>
                <Text type="secondary">Resueltas (Aprobadas + Rechazadas)</Text>
                <div style={{ marginTop: 8 }}>
                  <Statistic
                    value={(estadisticasSAID?.aprobadas || 0) + (estadisticasSAID?.rechazadas || 0)}
                    valueStyle={{ fontSize: '32px', color: '#1BA39C' }}
                    suffix={<Text type="secondary" style={{ fontSize: 14 }}>solicitudes</Text>}
                  />
                </div>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Solicitudes recientes */}
      <Card
        title="Solicitudes Recientes"
        extra={
          <Button type="primary" onClick={() => navigate('/solicitudes-said')}>
            Ver todas
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={solicitudesRecientes}
          rowKey="id_solicitud"
          pagination={false}
          locale={{ emptyText: 'No hay solicitudes recientes' }}
        />
      </Card>
    </div>
  );
};

export default Dashboard;
