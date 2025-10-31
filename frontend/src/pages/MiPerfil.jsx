import { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Space,
  message,
  Divider,
  Row,
  Col,
  Avatar,
  Typography,
  Tag,
  Modal,
} from 'antd';
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  IdcardOutlined,
  LockOutlined,
  SaveOutlined,
  EditOutlined,
} from '@ant-design/icons';
import useAuthStore from '../store/useAuthStore';
import api from '../config/api';

const { Title, Text } = Typography;

const MiPerfil = () => {
  const user = useAuthStore((state) => state.user);
  const fetchUser = useAuthStore((state) => state.fetchUser);
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Inicializar formulario con datos del usuario
  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        dni: user.dni,
        telefono: user.telefono,
      });
    }
  }, [user, form]);

  const handleUpdateProfile = async (values) => {
    setLoading(true);
    try {
      // Usar id_usuario del user
      await api.put(`/usuarios/${user.id_usuario}`, values);
      message.success('Perfil actualizado exitosamente');
      // Recargar datos del usuario desde el backend
      await fetchUser();
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al actualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (values) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('Las contraseñas no coinciden');
      return;
    }

    setPasswordLoading(true);
    try {
      await api.put(`/usuarios/${user.id_usuario}/password`, {
        newPassword: values.newPassword,
      });
      message.success('Contraseña actualizada exitosamente');
      setPasswordModalVisible(false);
      passwordForm.resetFields();
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al cambiar contraseña');
    } finally {
      setPasswordLoading(false);
    }
  };

  const getRolColor = (rol) => {
    const colors = {
      'SUPER_ADMIN': 'red',
      'ADMIN': 'orange',
      'AUDITOR_JEFE': 'purple',
      'AUDITOR_SENIOR': 'blue',
      'AUDITOR': 'cyan',
      'PROVEEDOR_ADMIN': 'green',
      'PROVEEDOR': 'lime',
      'CONSULTA': 'gray',
    };
    return colors[rol] || 'default';
  };

  return (
    <div className="p-6">
      <Title level={2}>Mi Perfil</Title>
      <Text type="secondary">Gestiona tu información personal y configuración de cuenta</Text>

      <Row gutter={24} className="mt-6">
        {/* Columna izquierda - Info básica */}
        <Col xs={24} lg={8}>
          <Card>
            <div className="text-center mb-4">
              <Avatar
                size={120}
                icon={<UserOutlined />}
                style={{ backgroundColor: '#1BA39C' }}
              />
              <Title level={4} className="mt-4 mb-2">
                {user?.nombre} {user?.apellido}
              </Title>
              <Text type="secondary">@{user?.username}</Text>
            </div>

            <Divider />

            <div className="space-y-3">
              <div>
                <Text strong>Roles:</Text>
                <div className="mt-2 space-x-2">
                  {user?.roles?.map((rol) => (
                    <Tag key={rol} color={getRolColor(rol)}>
                      {rol.replace('_', ' ')}
                    </Tag>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <Text strong>Permisos:</Text>
                <div className="mt-2">
                  <Text type="secondary">
                    {user?.permissions?.length || 0} permisos asignados
                  </Text>
                </div>
              </div>

              <div className="mt-4">
                <Text strong>Último acceso:</Text>
                <div className="mt-1">
                  <Text type="secondary">
                    {user?.ultimo_login
                      ? new Date(user.ultimo_login).toLocaleString('es-AR')
                      : 'Primer acceso'}
                  </Text>
                </div>
              </div>

              <div className="mt-4">
                <Text strong>Cuenta creada:</Text>
                <div className="mt-1">
                  <Text type="secondary">
                    {user?.fecha_alta
                      ? new Date(user.fecha_alta).toLocaleDateString('es-AR')
                      : '-'}
                  </Text>
                </div>
              </div>
            </div>

            <Divider />

            <Button
              block
              icon={<LockOutlined />}
              onClick={() => setPasswordModalVisible(true)}
            >
              Cambiar Contraseña
            </Button>
          </Card>
        </Col>

        {/* Columna derecha - Formulario de edición */}
        <Col xs={24} lg={16}>
          <Card title="Información Personal" extra={<EditOutlined />}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleUpdateProfile}
              initialValues={{
                nombre: user?.nombre,
                apellido: user?.apellido,
                email: user?.email,
                dni: user?.dni,
                telefono: user?.telefono,
              }}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="nombre"
                    label="Nombre"
                    rules={[{ required: true, message: 'Ingrese su nombre' }]}
                  >
                    <Input prefix={<UserOutlined />} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="apellido"
                    label="Apellido"
                    rules={[{ required: true, message: 'Ingrese su apellido' }]}
                  >
                    <Input prefix={<UserOutlined />} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Ingrese su email' },
                  { type: 'email', message: 'Email inválido' },
                ]}
              >
                <Input prefix={<MailOutlined />} />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="dni" label="DNI">
                    <Input prefix={<IdcardOutlined />} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="telefono" label="Teléfono">
                    <Input prefix={<PhoneOutlined />} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item>
                <Space>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SaveOutlined />}
                    loading={loading}
                  >
                    Guardar Cambios
                  </Button>
                  <Button onClick={() => form.resetFields()}>
                    Cancelar
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>

          {/* Card de información adicional */}
          <Card title="Información de la Cuenta" className="mt-4">
            <Row gutter={16}>
              <Col span={12}>
                <div className="mb-4">
                  <Text strong>Usuario:</Text>
                  <div className="mt-1">
                    <Text>{user?.username}</Text>
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div className="mb-4">
                  <Text strong>Estado:</Text>
                  <div className="mt-1">
                    <Tag color={user?.activo ? 'green' : 'red'}>
                      {user?.activo ? 'Activo' : 'Inactivo'}
                    </Tag>
                  </div>
                </div>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <div>
                  <Text strong>Email verificado:</Text>
                  <div className="mt-1">
                    <Tag color={user?.email_verificado ? 'green' : 'orange'}>
                      {user?.email_verificado ? 'Verificado' : 'Pendiente'}
                    </Tag>
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <Text strong>Intentos fallidos:</Text>
                  <div className="mt-1">
                    <Text>{user?.intentos_login_fallidos || 0}</Text>
                  </div>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Modal Cambiar Contraseña */}
      <Modal
        title="Cambiar Contraseña"
        open={passwordModalVisible}
        onCancel={() => {
          setPasswordModalVisible(false);
          passwordForm.resetFields();
        }}
        footer={null}
      >
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handleChangePassword}
        >
          <Form.Item
            name="newPassword"
            label="Nueva Contraseña"
            rules={[
              { required: true, message: 'Ingrese la nueva contraseña' },
              { min: 8, message: 'Mínimo 8 caracteres' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirmar Contraseña"
            rules={[
              { required: true, message: 'Confirme la contraseña' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Las contraseñas no coinciden'));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>

          <Form.Item className="mb-0">
            <Space className="w-full justify-end">
              <Button
                onClick={() => {
                  setPasswordModalVisible(false);
                  passwordForm.resetFields();
                }}
              >
                Cancelar
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={passwordLoading}
              >
                Cambiar Contraseña
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MiPerfil;
