import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  Typography,
  Select,
  Row,
  Col,
  message,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  FilterOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { empadronamientoService } from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { Title } = Typography;
const { Option } = Select;

const Empadronamiento = () => {
  const navigate = useNavigate();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [estadoFilter, setEstadoFilter] = useState(null);

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  useEffect(() => {
    // Aplicar filtros
    let filtered = data;

    if (searchText) {
      filtered = filtered.filter((item) =>
        item.numero_solicitud.toLowerCase().includes(searchText.toLowerCase()) ||
        item.paciente_nombre.toLowerCase().includes(searchText.toLowerCase()) ||
        item.paciente_apellido.toLowerCase().includes(searchText.toLowerCase()) ||
        item.paciente_dni.includes(searchText)
      );
    }

    if (estadoFilter) {
      filtered = filtered.filter((item) => item.estado === estadoFilter);
    }

    setFilteredData(filtered);
  }, [searchText, estadoFilter, data]);

  const fetchSolicitudes = async () => {
    try {
      setLoading(true);
      const response = await empadronamientoService.getAll();
      setData(response.data.data);
      setFilteredData(response.data.data);
    } catch (error) {
      message.error('Error al cargar solicitudes');
      console.error(error);
    } finally {
      setLoading(false);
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

  const columns = [
    {
      title: 'N° Solicitud',
      dataIndex: 'numero_solicitud',
      key: 'numero_solicitud',
      fixed: 'left',
      width: 180,
      render: (text) => <strong className="text-blue-600">{text}</strong>,
    },
    {
      title: 'Paciente',
      key: 'paciente',
      width: 250,
      render: (_, record) => (
        <div>
          <div className="font-medium">
            {record.paciente_apellido}, {record.paciente_nombre}
          </div>
          <div className="text-xs text-gray-500">
            DNI: {record.paciente_dni}
          </div>
          {record.numeroafiliado && (
            <div className="text-xs text-gray-500">
              Afiliado: {record.numeroafiliado}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Proveedor',
      dataIndex: 'proveedor_razon_social',
      key: 'proveedor',
      width: 200,
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      width: 140,
      render: (estado) => getEstadoTag(estado),
    },
    {
      title: 'Auditor',
      dataIndex: 'auditor_nombre',
      key: 'auditor',
      width: 180,
      render: (text) => text || <span className="text-gray-400">Sin asignar</span>,
    },
    {
      title: 'Fecha Envío',
      dataIndex: 'fecha_envio',
      key: 'fecha_envio',
      width: 120,
      render: (fecha) =>
        fecha ? new Date(fecha).toLocaleDateString('es-AR') : '-',
    },
    {
      title: 'Fecha Alta',
      dataIndex: 'fecha_alta',
      key: 'fecha_alta',
      width: 120,
      render: (fecha) => new Date(fecha).toLocaleDateString('es-AR'),
    },
    {
      title: 'Acciones',
      key: 'actions',
      fixed: 'right',
      width: 100,
      render: (_, record) => (
        <Button
          type="primary"
          icon={<EyeOutlined />}
          size="small"
          onClick={() => navigate(`/empadronamiento/${record.id_empadronamiento}`)}
        >
          Ver
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Title level={2} className="!mb-0">
          Gestión de Empadronamiento
        </Title>

        {hasPermission('SOLICITUD_CREATE') && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => navigate('/empadronamiento/nuevo')}
          >
            Nueva Solicitud
          </Button>
        )}
      </div>

      {/* Filtros */}
      <Card>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="Buscar por N° solicitud, paciente, DNI..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
              size="large"
            />
          </Col>

          <Col xs={24} sm={12} md={8}>
            <Select
              placeholder="Filtrar por estado"
              value={estadoFilter}
              onChange={setEstadoFilter}
              allowClear
              className="w-full"
              size="large"
              suffixIcon={<FilterOutlined />}
            >
              <Option value="BORRADOR">Borrador</Option>
              <Option value="ENVIADO">Enviado</Option>
              <Option value="EN_REVISION">En Revisión</Option>
              <Option value="OBSERVADO">Observado</Option>
              <Option value="APROBADO">Aprobado</Option>
              <Option value="RECHAZADO">Rechazado</Option>
              <Option value="CANCELADO">Cancelado</Option>
            </Select>
          </Col>

          <Col xs={24} sm={24} md={8} className="flex justify-end">
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={fetchSolicitudes}
                loading={loading}
                size="large"
              >
                Actualizar
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Tabla */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id_empadronamiento"
          loading={loading}
          scroll={{ x: 1400 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total: ${total} solicitudes`,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
        />
      </Card>
    </div>
  );
};

export default Empadronamiento;
