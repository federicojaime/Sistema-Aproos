import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  Input,
  Button,
  Card,
  Typography,
  Alert,
  Space,
  Divider,
} from 'antd';
import {
  UserOutlined,
  LockOutlined,
  MedicineBoxOutlined,
} from '@ant-design/icons';
import useAuthStore from '../store/useAuthStore';

const { Title, Text } = Typography;

const Login = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const login = useAuthStore((state) => state.login);

  const onFinish = async (values) => {
    setLoading(true);
    setError(null);

    const result = await login(values);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        backgroundImage: 'url(/fondo.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
      }}
    >
      {/* Overlay oscuro para mejorar legibilidad */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(2px)',
        }}
      />

      <div className="w-full max-w-md px-4" style={{ position: 'relative', zIndex: 1 }}>
        <Card
          className="shadow-2xl"
          style={{
            borderRadius: '20px',
            border: 'none',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            padding: '20px',
          }}
        >
          {/* Logo APROOS */}
          <div className="text-center mb-8">
            <div className="mb-6 flex justify-center">
              <img
                src="/logo.png"
                alt="APROOS Logo"
                className="h-20 object-contain"
              />
            </div>
            <Title level={2} className="!mb-2" style={{ color: '#1BA39C', fontWeight: 'bold' }}>
              Sistema de Gestión
            </Title>
            <Text type="secondary" className="text-base" style={{ fontSize: '16px' }}>
              Empadronamiento y Auditoría SAID
            </Text>
          </div>

          {/* Mensaje de error */}
          {error && (
            <Alert
              message={error}
              type="error"
              showIcon
              closable
              onClose={() => setError(null)}
              className="mb-4"
            />
          )}

          {/* Formulario */}
          <Form
            form={form}
            name="login"
            onFinish={onFinish}
            layout="vertical"
            size="large"
            autoComplete="off"
          >
            <Form.Item
              name="username"
              rules={[
                {
                  required: true,
                  message: 'Por favor ingrese su usuario',
                },
              ]}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#1BA39C', fontSize: '18px' }} />}
                placeholder="Usuario"
                autoComplete="username"
                style={{
                  height: '48px',
                  borderRadius: '10px',
                  border: '2px solid #E0F2F1',
                  fontSize: '15px',
                }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                {
                  required: true,
                  message: 'Por favor ingrese su contraseña',
                },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#1BA39C', fontSize: '18px' }} />}
                placeholder="Contraseña"
                autoComplete="current-password"
                style={{
                  height: '48px',
                  borderRadius: '10px',
                  border: '2px solid #E0F2F1',
                  fontSize: '15px',
                }}
              />
            </Form.Item>

            <Form.Item className="!mb-4">
              <Button
                type="primary"
                htmlType="submit"
                className="w-full"
                loading={loading}
                size="large"
                style={{
                  background: 'linear-gradient(135deg, #1BA39C 0%, #158F89 100%)',
                  border: 'none',
                  height: '48px',
                  fontSize: '16px',
                  fontWeight: '600',
                  boxShadow: '0 4px 12px rgba(27, 163, 156, 0.3)',
                }}
              >
                {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              </Button>
            </Form.Item>
          </Form>

          <Divider plain>
            <Text type="secondary" className="text-xs">
              Acceso seguro
            </Text>
          </Divider>

          {/* Info adicional */}
          <div className="text-center">
            <Space direction="vertical" size={4}>
              <Text type="secondary" className="text-xs">
                ¿Problemas para acceder?
              </Text>
              <Text type="secondary" className="text-xs">
                Contacte al administrador del sistema
              </Text>
            </Space>
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6">
          <Text
            style={{
              color: 'rgba(255, 255, 255, 0.9)',
              fontSize: '13px',
              textShadow: '0 1px 3px rgba(0,0,0,0.5)',
              fontWeight: '500',
            }}
          >
            APROOS © {new Date().getFullYear()} - Sistema de Auditoría
          </Text>
        </div>
      </div>
    </div>
  );
};

export default Login;
