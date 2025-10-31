import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  message,
  Popconfirm,
  Modal,
  Form,
  InputNumber,
  Select,
  Row,
  Col,
  Statistic,
  Divider,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  DollarOutlined,
  FileTextOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { Search } = Input;
const { Option } = Select;
const { TextArea } = Input;

const Nomenclador = () => {
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const user = useAuthStore((state) => state.user);

  // El proveedor solo puede ver, no puede editar/crear/eliminar
  const puedeEditar = hasPermission('nomenclador.update');
  const puedeCrear = hasPermission('nomenclador.create');
  const puedeEliminar = hasPermission('nomenclador.delete');

  const [prestaciones, setPrestaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPrestacion, setEditingPrestacion] = useState(null);
  const [estadisticas, setEstadisticas] = useState({});
  const [filtros, setFiltros] = useState({
    search: '',
    activo: 'true',
    categoria: '',
  });
  const [form] = Form.useForm();

  useEffect(() => {
    fetchPrestaciones();
    fetchEstadisticas();
  }, [filtros]);

  const fetchPrestaciones = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtros.search) params.append('search', filtros.search);
      if (filtros.activo) params.append('activo', filtros.activo);
      if (filtros.categoria) params.append('categoria', filtros.categoria);

      const response = await api.get(`/nomenclador?${params.toString()}`);
      setPrestaciones(response.data.data);
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al cargar prestaciones');
    } finally {
      setLoading(false);
    }
  };

  const fetchEstadisticas = async () => {
    try {
      const response = await api.get('/nomenclador/estadisticas');
      setEstadisticas(response.data.data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const handleOpenModal = (prestacion = null) => {
    setEditingPrestacion(prestacion);
    if (prestacion) {
      form.setFieldsValue({
        ...prestacion,
        // Convertir arrays de incompatibles y exclusiones desde texto
        codigos_incompatibles: prestacion.codigos_incompatibles?.split(',') || [],
        exclusiones_meses: prestacion.exclusiones_meses?.split(',') || [],
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setEditingPrestacion(null);
    form.resetFields();
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      // Convertir arrays a strings
      const data = {
        ...values,
        codigos_incompatibles: values.codigos_incompatibles?.join(',') || null,
        exclusiones_meses: values.exclusiones_meses?.join(',') || null,
      };

      if (editingPrestacion) {
        await api.put(`/nomenclador/${editingPrestacion.id_prestacion}`, data);
        message.success('Prestación actualizada exitosamente');
      } else {
        await api.post('/nomenclador', data);
        message.success('Prestación creada exitosamente');
      }

      handleCloseModal();
      fetchPrestaciones();
      fetchEstadisticas();
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al guardar prestación');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/nomenclador/${id}`);
      message.success('Prestación eliminada exitosamente');
      fetchPrestaciones();
      fetchEstadisticas();
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al eliminar prestación');
    }
  };

  const columns = [
    {
      title: 'Código',
      dataIndex: 'codigo',
      key: 'codigo',
      width: 100,
      sorter: (a, b) => a.codigo.localeCompare(b.codigo),
    },
    {
      title: 'Descripción',
      dataIndex: 'descripcion',
      key: 'descripcion',
      ellipsis: true,
      responsive: ['sm'],
    },
    {
      title: 'Valor',
      dataIndex: 'valor',
      key: 'valor',
      width: 120,
      align: 'right',
      render: (valor) => `$${parseFloat(valor).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
      sorter: (a, b) => a.valor - b.valor,
      responsive: ['md'],
    },
    {
      title: 'Edad',
      key: 'edad',
      width: 100,
      render: (_, record) => `${record.edad_desde} - ${record.edad_hasta}`,
      responsive: ['lg'],
    },
    {
      title: 'Tope Mes',
      dataIndex: 'tope_mes',
      key: 'tope_mes',
      width: 90,
      align: 'center',
      render: (tope) => tope || '-',
      responsive: ['lg'],
    },
    {
      title: 'Tope Anual',
      dataIndex: 'tope_anual',
      key: 'tope_anual',
      width: 100,
      align: 'center',
      render: (tope) => tope || '-',
      responsive: ['lg'],
    },
    {
      title: 'Auditoría',
      dataIndex: 'requiere_auditoria_previa',
      key: 'requiere_auditoria_previa',
      width: 110,
      render: (auditoria) => {
        const color = auditoria === 'SIEMPRE' ? 'red' : auditoria === '1° VEZ' ? 'orange' : 'green';
        return <Tag color={color}>{auditoria}</Tag>;
      },
      responsive: ['lg'],
    },
    {
      title: 'Estado',
      dataIndex: 'activo',
      key: 'activo',
      width: 90,
      align: 'center',
      render: (activo) => (
        <Tag color={activo ? 'green' : 'red'}>{activo ? 'Activo' : 'Inactivo'}</Tag>
      ),
      responsive: ['md'],
    },
    // Solo mostrar acciones si tiene permisos
    ...(puedeEditar || puedeEliminar ? [{
      title: 'Acciones',
      key: 'acciones',
      width: 120,
      render: (_, record) => (
        <Space size={4}>
          {puedeEditar && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(record)}
              size="small"
            >
              Editar
            </Button>
          )}
          {puedeEliminar && (
            <Popconfirm
              title="¿Eliminar prestación?"
              description="Esta acción desactivará la prestación"
              onConfirm={() => handleDelete(record.id_prestacion)}
              okText="Sí"
              cancelText="No"
            >
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
                size="small"
              >
                Eliminar
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    }] : []),
  ];

  return (
    <div style={{ padding: '16px' }}>
      {/* Estadísticas */}
      <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
        <Col xs={12} sm={12} md={6}>
          <Card style={{ height: '100%' }}>
            <Statistic
              title="Total Prestaciones"
              value={estadisticas.total || 0}
              prefix={<FileTextOutlined />}
              valueStyle={{ fontSize: '20px' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card style={{ height: '100%' }}>
            <Statistic
              title="Prestaciones Activas"
              value={estadisticas.activas || 0}
              valueStyle={{ color: '#3f8600', fontSize: '20px' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card style={{ height: '100%' }}>
            <Statistic
              title="Valor Promedio"
              value={estadisticas.valor_promedio || 0}
              precision={2}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#1890ff', fontSize: '20px' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card style={{ height: '100%' }}>
            <Statistic
              title="Categorías"
              value={estadisticas.categorias || 0}
              valueStyle={{ fontSize: '20px' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Card principal */}
      <Card
        title={
          <Space>
            <FileTextOutlined />
            <span>Nomenclador SAID</span>
          </Space>
        }
      >
        {/* Filtros y botones */}
        <Space direction="vertical" size="middle" style={{ width: '100%', marginBottom: '16px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <Search
              placeholder="Buscar por código o descripción"
              allowClear
              onSearch={(value) => setFiltros({ ...filtros, search: value })}
              onChange={(e) => !e.target.value && setFiltros({ ...filtros, search: '' })}
              style={{ flex: '1', minWidth: '200px', maxWidth: '400px' }}
            />
            <Select
              placeholder="Estado"
              value={filtros.activo}
              onChange={(value) => setFiltros({ ...filtros, activo: value })}
              style={{ minWidth: '120px' }}
            >
              <Option value="">Todos</Option>
              <Option value="true">Activos</Option>
              <Option value="false">Inactivos</Option>
            </Select>
            <Select
              placeholder="Categoría"
              value={filtros.categoria}
              onChange={(value) => setFiltros({ ...filtros, categoria: value })}
              style={{ minWidth: '120px' }}
              allowClear
            >
              <Option value="A">Categoría A</Option>
              <Option value="B">Categoría B</Option>
              <Option value="C">Categoría C</Option>
            </Select>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchPrestaciones}
              loading={loading}
            >
              Actualizar
            </Button>
          </div>
          {puedeCrear && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => handleOpenModal()}
              block
              size="large"
              style={{ maxWidth: '300px' }}
            >
              Nueva Prestación
            </Button>
          )}
        </Space>

        {/* Tabla */}
        <Table
          columns={columns}
          dataSource={prestaciones}
          rowKey="id_prestacion"
          loading={loading}
          scroll={{ x: 'max-content' }}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total) => `Total: ${total} prestaciones`,
            size: 'small',
          }}
        />
      </Card>

      {/* Modal para crear/editar */}
      <Modal
        title={editingPrestacion ? 'Editar Prestación' : 'Nueva Prestación'}
        open={modalVisible}
        onCancel={handleCloseModal}
        width={900}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            carencia_meses: 0,
            edad_desde: 0,
            edad_hasta: 999,
            requiere_auditoria_previa: 'NO',
            tope_mes_accion: 'RECHAZA',
            tope_anual_accion: 'RECHAZA',
            estado_incompatibilidad: 'RECHAZA',
            categoria: 'A',
            por_evento: 1,
            ambulatorio_internacion: 'A',
            activo: 1,
          }}
        >
          <Divider>Información Básica</Divider>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="Código"
                name="codigo"
                rules={[{ required: true, message: 'Código requerido' }]}
              >
                <Input disabled={editingPrestacion} placeholder="Ej: 6501002" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Valor ($)"
                name="valor"
                rules={[{ required: true, message: 'Valor requerido' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  step={0.01}
                  precision={2}
                  formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Categoría"
                name="categoria"
              >
                <Select>
                  <Option value="A">Categoría A</Option>
                  <Option value="B">Categoría B</Option>
                  <Option value="C">Categoría C</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Descripción"
            name="descripcion"
            rules={[{ required: true, message: 'Descripción requerida' }]}
          >
            <TextArea rows={2} placeholder="Descripción completa de la prestación" />
          </Form.Item>

          <Divider>Edades y Carencias</Divider>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Carencia (meses)" name="carencia_meses">
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Edad Desde" name="edad_desde">
                <InputNumber style={{ width: '100%' }} min={0} max={999} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Edad Hasta" name="edad_hasta">
                <InputNumber style={{ width: '100%' }} min={0} max={999} />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Auditoría y Topes</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Requiere Auditoría Previa" name="requiere_auditoria_previa">
                <Select>
                  <Option value="NO">No</Option>
                  <Option value="1° VEZ">Primera Vez</Option>
                  <Option value="SIEMPRE">Siempre</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Ambulatorio/Internación" name="ambulatorio_internacion">
                <Select>
                  <Option value="A">Ambulatorio</Option>
                  <Option value="I">Internación</Option>
                  <Option value="AMBOS">Ambos</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="Tope Mensual"
                name="tope_mes"
                rules={[
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const topeAnual = getFieldValue('tope_anual');
                      if (!value || !topeAnual || value <= topeAnual) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('El tope mensual no puede ser mayor al tope anual'));
                    },
                  }),
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  placeholder="Sin tope"
                  onChange={() => form.validateFields(['tope_anual'])}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Acción Tope Mes" name="tope_mes_accion">
                <Select>
                  <Option value="RECHAZA">Rechazar</Option>
                  <Option value="AUDITORIA">Auditoría</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Estado" name="activo">
                <Select>
                  <Option value={1}>Activo</Option>
                  <Option value={0}>Inactivo</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="Tope Anual"
                name="tope_anual"
                rules={[
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const topeMes = getFieldValue('tope_mes');
                      if (!value || !topeMes || value >= topeMes) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('El tope anual no puede ser menor al tope mensual'));
                    },
                  }),
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  placeholder="Sin tope"
                  onChange={() => form.validateFields(['tope_mes'])}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Acción Tope Anual" name="tope_anual_accion">
                <Select>
                  <Option value="RECHAZA">Rechazar</Option>
                  <Option value="AUDITORIA">Auditoría</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Tope de Vida" name="tope_vida">
                <InputNumber style={{ width: '100%' }} min={0} placeholder="Sin tope" />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Incompatibilidades y Exclusiones</Divider>
          <Form.Item
            label="Códigos Incompatibles"
            name="codigos_incompatibles"
            help="Ingrese los códigos incompatibles separados por Enter"
          >
            <Select
              mode="tags"
              style={{ width: '100%' }}
              placeholder="Ej: 6501002, 6501013"
              tokenSeparators={[',']}
            />
          </Form.Item>

          <Form.Item
            label="Meses Excluidos"
            name="exclusiones_meses"
            help="Seleccione los meses en los que NO se puede aplicar esta prestación"
          >
            <Select
              mode="multiple"
              style={{ width: '100%' }}
              placeholder="Seleccione meses"
            >
              <Option value="enero">Enero</Option>
              <Option value="febrero">Febrero</Option>
              <Option value="marzo">Marzo</Option>
              <Option value="abril">Abril</Option>
              <Option value="mayo">Mayo</Option>
              <Option value="junio">Junio</Option>
              <Option value="julio">Julio</Option>
              <Option value="agosto">Agosto</Option>
              <Option value="septiembre">Septiembre</Option>
              <Option value="octubre">Octubre</Option>
              <Option value="noviembre">Noviembre</Option>
              <Option value="diciembre">Diciembre</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Observaciones"
            name="observaciones"
          >
            <TextArea rows={3} placeholder="Notas adicionales, requisitos especiales, etc." />
          </Form.Item>

          <Form.Item className="mb-0 text-right">
            <Space>
              <Button onClick={handleCloseModal}>Cancelar</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingPrestacion ? 'Actualizar' : 'Crear'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Nomenclador;
