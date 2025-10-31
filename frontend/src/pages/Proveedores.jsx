import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Switch,
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Statistic,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const Proveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProveedor, setEditingProveedor] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();
  const hasPermission = useAuthStore((state) => state.hasPermission);

  // Estadísticas
  const stats = {
    total: proveedores.length,
    activos: proveedores.filter(p => p.activo).length,
    inactivos: proveedores.filter(p => !p.activo).length,
  };

  useEffect(() => {
    fetchProveedores();
    fetchRoles();
  }, []);

  const fetchProveedores = async () => {
    setLoading(true);
    try {
      const response = await api.get('/usuarios', {
        params: { rol: 'PROVEEDOR' },
      });
      setProveedores(response.data.data);
    } catch (error) {
      message.error('Error al cargar proveedores');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await api.get('/usuarios/roles');
      // Filtrar solo roles de proveedor
      const rolesProveedor = response.data.data.filter(r =>
        r.nombre.includes('PROVEEDOR')
      );
      setRoles(rolesProveedor);
    } catch (error) {
      console.error('Error al cargar roles:', error);
    }
  };

  const handleCreate = () => {
    setEditingProveedor(null);
    form.resetFields();
    form.setFieldsValue({ activo: true });
    setModalVisible(true);
  };

  const handleEdit = (proveedor) => {
    setEditingProveedor(proveedor);
    form.setFieldsValue({
      username: proveedor.username,
      email: proveedor.email,
      nombre: proveedor.nombre,
      apellido: proveedor.apellido,
      dni: proveedor.dni,
      telefono: proveedor.telefono,
      razon_social: proveedor.razon_social || `${proveedor.apellido}, ${proveedor.nombre}`,
      direccion: proveedor.direccion || '',
      localidad: proveedor.localidad || '',
      activo: proveedor.activo,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/usuarios/${id}`);
      message.success('Proveedor eliminado exitosamente');
      fetchProveedores();
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al eliminar proveedor');
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingProveedor) {
        // Editar
        await api.put(`/usuarios/${editingProveedor.id_usuario}`, {
          ...values,
          roles: [7], // Rol PROVEEDOR
        });
        message.success('Proveedor actualizado exitosamente');
      } else {
        // Crear
        await api.post('/usuarios', {
          ...values,
          roles: [7], // Rol PROVEEDOR
        });
        message.success('Proveedor creado exitosamente');
      }
      setModalVisible(false);
      form.resetFields();
      fetchProveedores();
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al guardar proveedor');
    }
  };

  // Filtrar proveedores por búsqueda
  const filteredProveedores = proveedores.filter(p =>
    p.nombre?.toLowerCase().includes(searchText.toLowerCase()) ||
    p.apellido?.toLowerCase().includes(searchText.toLowerCase()) ||
    p.username?.toLowerCase().includes(searchText.toLowerCase()) ||
    p.dni?.includes(searchText) ||
    p.email?.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: 'Usuario',
      dataIndex: 'username',
      key: 'username',
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: 'Nombre Completo',
      key: 'nombre_completo',
      render: (_, record) => `${record.nombre} ${record.apellido}`,
    },
    {
      title: 'DNI',
      dataIndex: 'dni',
      key: 'dni',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Teléfono',
      dataIndex: 'telefono',
      key: 'telefono',
    },
    {
      title: 'Estado',
      dataIndex: 'activo',
      key: 'activo',
      render: (activo) => (
        <Tag color={activo ? 'green' : 'red'}>
          {activo ? 'Activo' : 'Inactivo'}
        </Tag>
      ),
    },
    {
      title: 'Último Login',
      dataIndex: 'ultimo_login',
      key: 'ultimo_login',
      render: (date) => date ? new Date(date).toLocaleDateString('es-AR') : 'Nunca',
    },
    {
      title: 'Acciones',
      key: 'acciones',
      render: (_, record) => (
        <Space size="small">
          {hasPermission('USUARIO_UPDATE') && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              Editar
            </Button>
          )}
          {hasPermission('USUARIO_DELETE') && (
            <Popconfirm
              title="¿Está seguro de eliminar este proveedor?"
              onConfirm={() => handleDelete(record.id_usuario)}
              okText="Sí"
              cancelText="No"
            >
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
              >
                Eliminar
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '16px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px', color: '#1BA39C' }}>
          Gestión de Proveedores
        </h1>
        <p style={{ color: '#8c8c8c', fontSize: '14px' }}>
          Administre los proveedores que pueden crear solicitudes de empadronamiento
        </p>
      </div>

      {/* Estadísticas */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Total Proveedores"
              value={stats.total}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1BA39C' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Activos"
              value={stats.activos}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Inactivos"
              value={stats.inactivos}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Barra de acciones */}
      <div style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <Input
            placeholder="Buscar..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ flex: '1', minWidth: '200px', maxWidth: '400px' }}
            allowClear
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchProveedores}
          >
            Actualizar
          </Button>
        </div>

        {hasPermission('USUARIO_CREATE') && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleCreate}
            block
            size="large"
            style={{ maxWidth: '300px' }}
          >
            Nuevo Proveedor
          </Button>
        )}
      </div>

      {/* Tabla */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredProveedores}
          rowKey="id_usuario"
          loading={loading}
          scroll={{ x: 800 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total: ${total} proveedores`,
          }}
        />
      </Card>

      {/* Modal Crear/Editar */}
      <Modal
        title={editingProveedor ? 'Editar Proveedor' : 'Nuevo Proveedor'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="nombre"
                label="Nombre"
                rules={[{ required: true, message: 'Ingrese el nombre' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="apellido"
                label="Apellido"
                rules={[{ required: true, message: 'Ingrese el apellido' }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="username"
                label="Usuario"
                rules={[
                  { required: true, message: 'Ingrese el usuario' },
                  { min: 4, message: 'Mínimo 4 caracteres' },
                ]}
              >
                <Input disabled={!!editingProveedor} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Ingrese el email' },
                  { type: 'email', message: 'Email inválido' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>

          {!editingProveedor && (
            <Form.Item
              name="password"
              label="Contraseña"
              rules={[
                { required: true, message: 'Ingrese la contraseña' },
                { min: 8, message: 'Mínimo 8 caracteres' },
              ]}
            >
              <Input.Password />
            </Form.Item>
          )}

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="dni"
                label="DNI / CUIT"
                rules={[{ required: true, message: 'Ingrese el DNI o CUIT' }]}
              >
                <Input placeholder="Sin guiones ni puntos" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="telefono"
                label="Teléfono"
                rules={[{ required: true, message: 'Ingrese el teléfono' }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="razon_social"
            label="Razón Social / Nombre del Prestador"
            rules={[{ required: true, message: 'Ingrese la razón social' }]}
            tooltip="Este será el nombre que aparecerá en las solicitudes SAID como prestador"
          >
            <Input placeholder="Ej: Pérez, Juan - Prestador de Servicios" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="direccion"
                label="Dirección"
                rules={[{ required: true, message: 'Ingrese la dirección' }]}
              >
                <Input placeholder="Calle y número" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="localidad"
                label="Localidad"
                rules={[{ required: true, message: 'Ingrese la localidad' }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="activo"
            label="Estado"
            valuePropName="checked"
          >
            <Switch checkedChildren="Activo" unCheckedChildren="Inactivo" />
          </Form.Item>

          <div className="flex justify-end gap-2 mt-6">
            <Button onClick={() => {
              setModalVisible(false);
              form.resetFields();
            }}>
              Cancelar
            </Button>
            <Button type="primary" htmlType="submit">
              {editingProveedor ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Proveedores;
