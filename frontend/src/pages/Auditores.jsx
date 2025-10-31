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
  Select,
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
  AuditOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { Option } = Select;

const Auditores = () => {
  const [auditores, setAuditores] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAuditor, setEditingAuditor] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();
  const hasPermission = useAuthStore((state) => state.hasPermission);

  // Estadísticas
  const stats = {
    total: auditores.length,
    activos: auditores.filter(a => a.activo).length,
    jefes: auditores.filter(a => a.roles?.includes('AUDITOR_JEFE')).length,
    seniors: auditores.filter(a => a.roles?.includes('AUDITOR_SENIOR')).length,
  };

  useEffect(() => {
    fetchAuditores();
    fetchRoles();
  }, []);

  const fetchAuditores = async () => {
    setLoading(true);
    try {
      const response = await api.get('/usuarios');
      // Filtrar solo auditores
      const auditData = response.data.data.filter(u =>
        u.roles?.some(r => r.includes('AUDITOR'))
      );
      setAuditores(auditData);
    } catch (error) {
      message.error('Error al cargar auditores');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await api.get('/usuarios/roles');
      // Filtrar solo roles de auditor
      const rolesAuditor = response.data.data.filter(r =>
        r.nombre.includes('AUDITOR')
      );
      setRoles(rolesAuditor);
    } catch (error) {
      console.error('Error al cargar roles:', error);
    }
  };

  const handleCreate = () => {
    setEditingAuditor(null);
    form.resetFields();
    form.setFieldsValue({ activo: true, rol: 5 }); // AUDITOR por defecto
    setModalVisible(true);
  };

  const handleEdit = (auditor) => {
    setEditingAuditor(auditor);

    // Determinar el rol del auditor
    let rolId = 5; // AUDITOR por defecto
    if (auditor.roles?.includes('AUDITOR_JEFE')) rolId = 3;
    else if (auditor.roles?.includes('AUDITOR_SENIOR')) rolId = 4;

    form.setFieldsValue({
      username: auditor.username,
      email: auditor.email,
      nombre: auditor.nombre,
      apellido: auditor.apellido,
      dni: auditor.dni,
      telefono: auditor.telefono,
      activo: auditor.activo,
      rol: rolId,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/usuarios/${id}`);
      message.success('Auditor eliminado exitosamente');
      fetchAuditores();
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al eliminar auditor');
    }
  };

  const handleSubmit = async (values) => {
    try {
      const { rol, ...rest } = values;

      if (editingAuditor) {
        // Editar
        await api.put(`/usuarios/${editingAuditor.id_usuario}`, {
          ...rest,
          roles: [rol],
        });
        message.success('Auditor actualizado exitosamente');
      } else {
        // Crear
        await api.post('/usuarios', {
          ...rest,
          roles: [rol],
        });
        message.success('Auditor creado exitosamente');
      }
      setModalVisible(false);
      form.resetFields();
      fetchAuditores();
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al guardar auditor');
    }
  };

  // Filtrar auditores por búsqueda
  const filteredAuditores = auditores.filter(a =>
    a.nombre?.toLowerCase().includes(searchText.toLowerCase()) ||
    a.apellido?.toLowerCase().includes(searchText.toLowerCase()) ||
    a.username?.toLowerCase().includes(searchText.toLowerCase()) ||
    a.dni?.includes(searchText) ||
    a.email?.toLowerCase().includes(searchText.toLowerCase())
  );

  const getRolColor = (roles) => {
    if (roles?.includes('AUDITOR_JEFE')) return 'purple';
    if (roles?.includes('AUDITOR_SENIOR')) return 'blue';
    return 'cyan';
  };

  const getRolLabel = (roles) => {
    if (roles?.includes('AUDITOR_JEFE')) return 'Jefe';
    if (roles?.includes('AUDITOR_SENIOR')) return 'Senior';
    return 'Auditor';
  };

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
      title: 'Nivel',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles) => (
        <Tag color={getRolColor(roles)}>
          {getRolLabel(roles)}
        </Tag>
      ),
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
              title="¿Está seguro de eliminar este auditor?"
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
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Gestión de Auditores</h1>
        <p className="text-gray-600">
          Administre los auditores que revisan y aprueban solicitudes
        </p>
      </div>

      {/* Estadísticas */}
      <Row gutter={16} className="mb-6">
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Total Auditores"
              value={stats.total}
              prefix={<AuditOutlined />}
              valueStyle={{ color: '#1BA39C' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Activos"
              value={stats.activos}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Jefes"
              value={stats.jefes}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Seniors"
              value={stats.seniors}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Barra de acciones */}
      <div className="mb-4 flex justify-between items-center">
        <Space>
          <Input
            placeholder="Buscar por nombre, DNI, email..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
            allowClear
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchAuditores}
          >
            Actualizar
          </Button>
        </Space>

        {hasPermission('USUARIO_CREATE') && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleCreate}
          >
            Nuevo Auditor
          </Button>
        )}
      </div>

      {/* Tabla */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredAuditores}
          rowKey="id_usuario"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total: ${total} auditores`,
          }}
        />
      </Card>

      {/* Modal Crear/Editar */}
      <Modal
        title={editingAuditor ? 'Editar Auditor' : 'Nuevo Auditor'}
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
                <Input disabled={!!editingAuditor} />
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

          {!editingAuditor && (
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
                label="DNI"
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="telefono"
                label="Teléfono"
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="rol"
            label="Nivel de Auditor"
            rules={[{ required: true, message: 'Seleccione el nivel' }]}
          >
            <Select>
              {roles.map(rol => (
                <Option key={rol.id_rol} value={rol.id_rol}>
                  {rol.nombre.replace('_', ' ')} - {rol.descripcion}
                </Option>
              ))}
            </Select>
          </Form.Item>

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
              {editingAuditor ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Auditores;
