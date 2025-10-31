import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Space,
  Input,
  Select,
  message,
  Tooltip,
  Row,
  Col,
  Statistic,
} from 'antd';
import {
  PlusOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { Search } = Input;
const { Option } = Select;

const SolicitudesSAID = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [solicitudes, setSolicitudes] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [filtros, setFiltros] = useState({
    estado: '',
    search: '',
  });

  // Verificar si el usuario es proveedor
  const esProveedor = user?.roles?.some(role =>
    role.toUpperCase() === 'PROVEEDOR'
  );

  // Cargar solicitudes
  const cargarSolicitudes = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filtros.estado) params.estado = filtros.estado;
      if (filtros.search) params.search = filtros.search;

      const response = await api.get('/solicitudes-said', { params });
      setSolicitudes(response.data.data);
    } catch (error) {
      console.error('Error al cargar solicitudes:', error);
      message.error('Error al cargar las solicitudes');
    } finally {
      setLoading(false);
    }
  };

  // Cargar estadísticas
  const cargarEstadisticas = async () => {
    try {
      const response = await api.get('/solicitudes-said/estadisticas');
      setEstadisticas(response.data.data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  useEffect(() => {
    cargarSolicitudes();
    cargarEstadisticas();
  }, [filtros]);

  // Columnas de la tabla
  const columns = [
    {
      title: 'N° Solicitud',
      dataIndex: 'numero_solicitud',
      key: 'numero_solicitud',
      width: 180,
      fixed: 'left',
      render: (text) => <strong style={{ color: '#1BA39C' }}>{text}</strong>,
    },
    {
      title: 'Afiliado',
      key: 'afiliado',
      width: 250,
      render: (_, record) => (
        <div>
          <div><strong>{record.apellido_afiliado}, {record.nombre_afiliado}</strong></div>
          <div style={{ fontSize: '12px', color: '#888' }}>DNI: {record.dni_afiliado}</div>
        </div>
      ),
    },
    {
      title: 'CUD',
      dataIndex: 'cud_numero',
      key: 'cud_numero',
      width: 120,
    },
    {
      title: 'Obra Social',
      dataIndex: 'obra_social_sigla',
      key: 'obra_social_sigla',
      width: 120,
    },
    {
      title: 'Prestaciones',
      dataIndex: 'cantidad_prestaciones',
      key: 'cantidad_prestaciones',
      width: 120,
      align: 'center',
      render: (count) => <Tag color="blue">{count}</Tag>,
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      width: 140,
      render: (estado) => {
        const colorMap = {
          PENDIENTE: 'orange',
          EN_REVISION: 'blue',
          APROBADA: 'green',
          RECHAZADA: 'red',
          OBSERVADA: 'purple',
        };
        const labelMap = {
          PENDIENTE: 'Pendiente',
          EN_REVISION: 'En Revisión',
          APROBADA: 'Aprobada',
          RECHAZADA: 'Rechazada',
          OBSERVADA: 'Observada',
        };
        return <Tag color={colorMap[estado]}>{labelMap[estado]}</Tag>;
      },
    },
    {
      title: 'Auditor',
      dataIndex: 'auditor_username',
      key: 'auditor_username',
      width: 120,
      render: (auditor) => auditor || <span style={{ color: '#ccc' }}>Sin asignar</span>,
    },
    {
      title: 'Fecha Creación',
      dataIndex: 'fecha_creacion',
      key: 'fecha_creacion',
      width: 120,
      render: (fecha) => dayjs(fecha).format('DD/MM/YYYY'),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Tooltip title="Ver detalles">
            <Button
              type="primary"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => navigate(`/solicitudes-said/${record.id_solicitud}`)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '16px' }}>
      {/* Título */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 'bold', color: '#1BA39C' }}>
          <FileTextOutlined /> Solicitudes SAID
        </h1>
        <p style={{ color: '#8c8c8c', marginTop: 8, fontSize: '14px' }}>
          Gestión de Solicitudes de Apoyo para la Inclusión de la Discapacidad
        </p>
      </div>

      {/* Estadísticas */}
      {estadisticas && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={12} sm={8} md={4}>
            <Card>
              <Statistic
                title="Total"
                value={estadisticas.total}
                valueStyle={{ color: '#1BA39C', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card>
              <Statistic
                title="Pendientes"
                value={estadisticas.pendientes}
                valueStyle={{ color: '#fa8c16', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card>
              <Statistic
                title="En Revisión"
                value={estadisticas.en_revision}
                valueStyle={{ color: '#1890ff', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card>
              <Statistic
                title="Aprobadas"
                value={estadisticas.aprobadas}
                valueStyle={{ color: '#52c41a', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card>
              <Statistic
                title="Rechazadas"
                value={estadisticas.rechazadas}
                valueStyle={{ color: '#ff4d4f', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card>
              <Statistic
                title="Observadas"
                value={estadisticas.observadas}
                valueStyle={{ color: '#722ed1', fontSize: '20px' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Filtros y acciones */}
      <Card style={{ marginBottom: 16 }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', width: '100%' }}>
            <Search
              placeholder="Buscar..."
              allowClear
              style={{ flex: '1', minWidth: '200px', maxWidth: '400px' }}
              onSearch={(value) => setFiltros({ ...filtros, search: value?.trim() || '' })}
              enterButton={<SearchOutlined />}
            />

            <Select
              placeholder="Estado"
              allowClear
              style={{ minWidth: '150px', flex: '0 0 auto' }}
              value={filtros.estado || undefined}
              onChange={(value) => setFiltros({ ...filtros, estado: value })}
            >
              <Option value="PENDIENTE">Pendiente</Option>
              <Option value="EN_REVISION">En Revisión</Option>
              <Option value="APROBADA">Aprobada</Option>
              <Option value="RECHAZADA">Rechazada</Option>
              <Option value="OBSERVADA">Observada</Option>
            </Select>

            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                setFiltros({ estado: '', search: '' });
                cargarSolicitudes();
                cargarEstadisticas();
              }}
            >
              Recargar
            </Button>
          </div>

          {/* Botón Nueva Solicitud - SOLO PARA PROVEEDORES */}
          {esProveedor && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/solicitudes-said/nueva')}
              size="large"
              block
              style={{ maxWidth: '300px' }}
            >
              Nueva Solicitud
            </Button>
          )}
        </Space>
      </Card>

      {/* Tabla de solicitudes */}
      <Card>
        <Table
          columns={columns}
          scroll={{ x: 1000 }}
          dataSource={solicitudes}
          loading={loading}
          rowKey="id_solicitud"
          scroll={{ x: 1400 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total: ${total} solicitudes`,
          }}
        />
      </Card>
    </div>
  );
};

export default SolicitudesSAID;
