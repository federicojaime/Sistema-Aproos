import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Input,
  Button,
  Table,
  Tag,
  Descriptions,
  Row,
  Col,
  Statistic,
  Timeline,
  Tabs,
  Space,
  message,
  Spin,
  Empty,
  Divider,
  Typography,
} from 'antd';
import {
  SearchOutlined,
  UserOutlined,
  FileTextOutlined,
  MedicineBoxOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  AuditOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../config/api';

const { Search } = Input;
const { Title, Text } = Typography;

const HistorialPaciente = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [pacientesEncontrados, setPacientesEncontrados] = useState([]);
  const [historial, setHistorial] = useState(null);

  const buscarPacientes = async (valor) => {
    if (!valor || valor.length < 2) {
      message.warning('Ingrese al menos 2 caracteres para buscar');
      return;
    }

    setSearchLoading(true);
    try {
      const response = await api.get(`/historial/buscar?q=${valor}`);
      setPacientesEncontrados(response.data.data);

      if (response.data.data.length === 0) {
        message.info('No se encontraron pacientes');
      }
    } catch (error) {
      console.error('Error al buscar pacientes:', error);
      message.error('Error al buscar pacientes');
    } finally {
      setSearchLoading(false);
    }
  };

  const cargarHistorial = async (dni) => {
    setLoading(true);
    try {
      const response = await api.get(`/historial/dni/${dni}`);
      setHistorial(response.data.data);
      setPacientesEncontrados([]);
    } catch (error) {
      console.error('Error al cargar historial:', error);
      message.error('Error al cargar historial del paciente');
    } finally {
      setLoading(false);
    }
  };

  const columnasPacientes = [
    {
      title: 'DNI',
      dataIndex: 'dni',
      key: 'dni',
      width: 120,
    },
    {
      title: 'Apellido y Nombre',
      key: 'nombre_completo',
      render: (_, record) => `${record.apellido}, ${record.nombre}`,
    },
    {
      title: 'Fecha Nacimiento',
      dataIndex: 'fecha_nacimiento',
      key: 'fecha_nacimiento',
      width: 130,
      render: (fecha) => fecha ? dayjs(fecha).format('DD/MM/YYYY') : '-',
      responsive: ['md'],
    },
    {
      title: 'Historial',
      key: 'historial',
      width: 200,
      render: (_, record) => (
        <Space>
          <Tag color="blue">{record.total_empadronamientos || 0} Empad.</Tag>
          <Tag color="green">{record.total_solicitudes_said || 0} SAID</Tag>
        </Space>
      ),
      responsive: ['sm'],
    },
    {
      title: 'Acciones',
      key: 'acciones',
      width: 100,
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<HistoryOutlined />}
          onClick={() => cargarHistorial(record.dni)}
        >
          Ver
        </Button>
      ),
    },
  ];

  const columnasEmpadronamiento = [
    {
      title: 'Fecha',
      dataIndex: 'fecha_solicitud',
      key: 'fecha_solicitud',
      render: (fecha) => dayjs(fecha).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Obra Social',
      dataIndex: 'obra_social_sigla',
      key: 'obra_social',
      responsive: ['md'],
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      render: (estado) => {
        const colors = {
          PENDIENTE: 'orange',
          EN_REVISION: 'blue',
          APROBADO: 'green',
          RECHAZADO: 'red',
          OBSERVADO: 'purple',
        };
        return <Tag color={colors[estado]}>{estado}</Tag>;
      },
    },
    {
      title: 'Auditor',
      dataIndex: 'auditor_nombre',
      key: 'auditor',
      render: (nombre) => nombre || '-',
      responsive: ['lg'],
    },
  ];

  const columnasSAID = [
    {
      title: 'N° Solicitud',
      dataIndex: 'numero_solicitud',
      key: 'numero_solicitud',
      render: (numero) => <Text strong style={{ color: '#1BA39C' }}>{numero}</Text>,
    },
    {
      title: 'Fecha',
      dataIndex: 'fecha_creacion',
      key: 'fecha_creacion',
      render: (fecha) => dayjs(fecha).format('DD/MM/YYYY'),
      responsive: ['sm'],
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      render: (estado) => {
        const colors = {
          PENDIENTE: 'orange',
          EN_REVISION: 'blue',
          APROBADA: 'green',
          RECHAZADA: 'red',
          OBSERVADA: 'purple',
        };
        const labels = {
          PENDIENTE: 'Pendiente',
          EN_REVISION: 'En Revisión',
          APROBADA: 'Aprobada',
          RECHAZADA: 'Rechazada',
          OBSERVADA: 'Observada',
        };
        return <Tag color={colors[estado]}>{labels[estado]}</Tag>;
      },
    },
    {
      title: 'Prestaciones',
      key: 'prestaciones',
      render: (_, record) => (
        <Tag color="blue">{record.prestaciones?.length || 0}</Tag>
      ),
      responsive: ['md'],
    },
    {
      title: 'Acciones',
      key: 'acciones',
      width: 120,
      render: (_, record) => {
        if (record.estado === 'PENDIENTE' || record.estado === 'EN_REVISION' || record.estado === 'OBSERVADA') {
          return (
            <Button
              type="primary"
              size="small"
              icon={<AuditOutlined />}
              onClick={() => navigate(`/solicitudes-said/${record.id_solicitud}`)}
            >
              Auditar
            </Button>
          );
        }
        return null;
      },
    },
  ];

  return (
    <div style={{ padding: '16px' }}>
      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <Title level={2} style={{ color: '#1BA39C', marginBottom: 8, fontSize: '20px' }}>
          <HistoryOutlined /> Historial del Paciente
        </Title>
        <Text type="secondary" style={{ fontSize: '13px' }}>
          Consulta el historial completo de empadronamientos y solicitudes SAID
        </Text>
      </div>

      {/* Buscador */}
      <Card style={{ marginBottom: 16 }}>
        <Search
          placeholder="Buscar por DNI, nombre o apellido"
          allowClear
          enterButton={<Button type="primary" icon={<SearchOutlined />}>Buscar</Button>}
          size="large"
          onSearch={buscarPacientes}
          loading={searchLoading}
        />

        {pacientesEncontrados.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <Title level={5}>Pacientes Encontrados ({pacientesEncontrados.length})</Title>
            <Table
              columns={columnasPacientes}
              dataSource={pacientesEncontrados}
              rowKey="id"
              pagination={{ pageSize: 10, size: 'small' }}
              size="small"
              scroll={{ x: 'max-content' }}
            />
          </div>
        )}
      </Card>

      {/* Historial del Paciente */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text>Cargando historial...</Text>
          </div>
        </div>
      ) : historial ? (
        <>
          {/* Información del Paciente */}
          <Card
            title={
              <Space>
                <UserOutlined style={{ color: '#1BA39C' }} />
                <span>Información del Paciente</span>
              </Space>
            }
            style={{ marginBottom: 24 }}
          >
            <Descriptions bordered column={{ xs: 1, sm: 2, md: 3 }}>
              <Descriptions.Item label="DNI">{historial.paciente.dni}</Descriptions.Item>
              <Descriptions.Item label="Nombre">
                {historial.paciente.nombre} {historial.paciente.apellido}
              </Descriptions.Item>
              <Descriptions.Item label="Fecha Nacimiento">
                {historial.paciente.fecha_nacimiento
                  ? dayjs(historial.paciente.fecha_nacimiento).format('DD/MM/YYYY')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Sexo">{historial.paciente.sexo || '-'}</Descriptions.Item>
              <Descriptions.Item label="Teléfono">{historial.paciente.telefono || '-'}</Descriptions.Item>
              <Descriptions.Item label="Email">{historial.paciente.email || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Estadísticas */}
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col xs={24} md={8}>
              <Card style={{ height: '100%' }}>
                <Statistic
                  title="Total Empadronamientos"
                  value={historial.estadisticas.empadronamiento.total}
                  prefix={<FileTextOutlined />}
                  valueStyle={{ color: '#1BA39C', fontSize: '20px' }}
                />
                <div style={{ marginTop: 12, fontSize: '12px' }}>
                  <Tag color="green">
                    {historial.estadisticas.empadronamiento.aprobados} Aprobados
                  </Tag>
                  <Tag color="red">
                    {historial.estadisticas.empadronamiento.rechazados} Rechazados
                  </Tag>
                  <Tag color="orange">
                    {historial.estadisticas.empadronamiento.pendientes} Pendientes
                  </Tag>
                </div>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card style={{ height: '100%' }}>
                <Statistic
                  title="Total Solicitudes SAID"
                  value={historial.estadisticas.solicitudesSAID.total}
                  prefix={<MedicineBoxOutlined />}
                  valueStyle={{ color: '#52c41a', fontSize: '20px' }}
                />
                <div style={{ marginTop: 12, fontSize: '12px' }}>
                  <Tag color="green">
                    {historial.estadisticas.solicitudesSAID.aprobadas} Aprobadas
                  </Tag>
                  <Tag color="red">
                    {historial.estadisticas.solicitudesSAID.rechazadas} Rechazadas
                  </Tag>
                  <Tag color="orange">
                    {historial.estadisticas.solicitudesSAID.pendientes} Pendientes
                  </Tag>
                </div>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card style={{ height: '100%' }}>
                <Statistic
                  title="Total Prestaciones"
                  value={historial.estadisticas.totalPrestaciones}
                  prefix={<InfoCircleOutlined />}
                  valueStyle={{ color: '#1890ff', fontSize: '20px' }}
                />
              </Card>
            </Col>
          </Row>

          {/* Tabs con Historial */}
          <Card>
            <Tabs
              defaultActiveKey="said"
              items={[
                {
                  key: 'said',
                  label: (
                    <span>
                      <MedicineBoxOutlined /> Solicitudes SAID ({historial.solicitudesSAID.length})
                    </span>
                  ),
                  children: historial.solicitudesSAID.length > 0 ? (
                    <Table
                      columns={columnasSAID}
                      dataSource={historial.solicitudesSAID}
                      rowKey="id_solicitud"
                      scroll={{ x: 'max-content' }}
                      pagination={{ pageSize: 10, size: 'small' }}
                      expandable={{
                        expandedRowRender: (record) => (
                          <div style={{ padding: '12px', background: '#fafafa' }}>
                            <Title level={5}>Prestaciones Solicitadas</Title>
                            {record.prestaciones && record.prestaciones.length > 0 ? (
                              <Table
                                columns={[
                                  {
                                    title: 'Código',
                                    dataIndex: 'codigo_prestacion',
                                    key: 'codigo_prestacion',
                                    width: 100,
                                  },
                                  {
                                    title: 'Descripción',
                                    dataIndex: 'descripcion_prestacion',
                                    key: 'descripcion_prestacion',
                                  },
                                  {
                                    title: 'Cantidad',
                                    dataIndex: 'frecuencia_mensual',
                                    key: 'frecuencia_mensual',
                                    width: 100,
                                    responsive: ['sm'],
                                  },
                                  {
                                    title: 'Estado',
                                    dataIndex: 'estado_autorizacion',
                                    key: 'estado_autorizacion',
                                    width: 120,
                                    render: (estado) => {
                                      const colors = {
                                        PENDIENTE: 'orange',
                                        APROBADA: 'green',
                                        RECHAZADA: 'red',
                                        OBSERVADA: 'purple',
                                      };
                                      return <Tag color={colors[estado]}>{estado}</Tag>;
                                    },
                                  },
                                ]}
                                dataSource={record.prestaciones}
                                rowKey="id_solicitud_prestacion"
                                pagination={false}
                                size="small"
                                scroll={{ x: 'max-content' }}
                              />
                            ) : (
                              <Empty description="Sin prestaciones" />
                            )}
                          </div>
                        ),
                      }}
                    />
                  ) : (
                    <Empty description="No hay solicitudes SAID registradas" />
                  ),
                },
                {
                  key: 'empadronamiento',
                  label: (
                    <span>
                      <FileTextOutlined /> Empadronamientos ({historial.empadronamientos.length})
                    </span>
                  ),
                  children: historial.empadronamientos.length > 0 ? (
                    <Table
                      columns={columnasEmpadronamiento}
                      dataSource={historial.empadronamientos}
                      rowKey="id_empadronamiento"
                      scroll={{ x: 'max-content' }}
                      pagination={{ pageSize: 10, size: 'small' }}
                    />
                  ) : (
                    <Empty description="No hay empadronamientos registrados" />
                  ),
                },
              ]}
            />
          </Card>
        </>
      ) : (
        <Card>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Busque un paciente para ver su historial"
          />
        </Card>
      )}
    </div>
  );
};

export default HistorialPaciente;
