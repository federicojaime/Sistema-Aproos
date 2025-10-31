import { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  Space,
  message,
  Alert,
  Descriptions,
  Tag,
  Result,
  Divider,
  Row,
  Col,
  Statistic,
} from 'antd';
import {
  QrcodeOutlined,
  CheckCircleOutlined,
  ScanOutlined,
  UserOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { Title, Text } = Typography;
const { TextArea } = Input;

const ValidarToken = () => {
  const [form] = Form.useForm();
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(false);
  const [validacionExitosa, setValidacionExitosa] = useState(null);

  const handleValidar = async (values) => {
    try {
      setLoading(true);
      setValidacionExitosa(null);

      const response = await api.post('/tokens-prestaciones/validar', {
        token: values.token.trim().toUpperCase(),
        id_proveedor: user?.id_proveedor || 1, // Ajustá según tu estructura
        observaciones: values.observaciones
      });

      if (response.data.success) {
        setValidacionExitosa(response.data.data);
        message.success('Token validado exitosamente. Prestación consumida.');
        form.resetFields();
      }
    } catch (error) {
      console.error('Error al validar token:', error);
      const errorMsg = error.response?.data?.message || 'Error al validar token';
      message.error(errorMsg);

      // Si hay información adicional en el error, mostrarla
      if (error.response?.data?.fecha_uso) {
        message.warning(`Este token ya fue usado el: ${new Date(error.response.data.fecha_uso).toLocaleString('es-AR')}`);
      }
      if (error.response?.data?.fecha_expiracion) {
        message.warning(`El token expiró el: ${new Date(error.response.data.fecha_expiracion).toLocaleString('es-AR')}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleNuevaValidacion = () => {
    setValidacionExitosa(null);
    form.resetFields();
  };

  return (
    <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card>
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <Title level={3} style={{ margin: 0 }}>
              <ScanOutlined /> Validar Token de Prestación
            </Title>
            <Text type="secondary">
              Ingresa el código del token proporcionado por el paciente para validar y consumir la prestación
            </Text>
          </Space>
        </Card>

        {!validacionExitosa ? (
          <>
            <Alert
              message="Instrucciones para validar"
              description={
                <Space direction="vertical" size={4}>
                  <Text>1. Solicita al paciente el código del token de 6 caracteres</Text>
                  <Text>2. Ingresa el código en el formulario (sin espacios ni guiones)</Text>
                  <Text>3. Opcionalmente, agrega observaciones sobre el servicio prestado</Text>
                  <Text>4. El token se marcará como usado y se registrará el consumo</Text>
                </Space>
              }
              type="info"
              showIcon
              icon={<QrcodeOutlined />}
            />

            <Card title="Formulario de Validación" bordered>
              <Form
                form={form}
                layout="vertical"
                onFinish={handleValidar}
                size="large"
              >
                <Form.Item
                  label="Código del Token"
                  name="token"
                  rules={[
                    { required: true, message: 'Ingrese el código del token' },
                    { min: 6, max: 8, message: 'El token debe tener entre 6 y 8 caracteres' },
                    { pattern: /^[A-Z0-9]+$/i, message: 'El token solo puede contener letras y números' }
                  ]}
                >
                  <Input
                    prefix={<QrcodeOutlined />}
                    placeholder="Ejemplo: ABC123"
                    maxLength={8}
                    style={{
                      fontSize: '24px',
                      fontWeight: 'bold',
                      letterSpacing: '4px',
                      textTransform: 'uppercase',
                      textAlign: 'center'
                    }}
                    autoComplete="off"
                  />
                </Form.Item>

                <Form.Item
                  label="Observaciones (opcional)"
                  name="observaciones"
                >
                  <TextArea
                    rows={3}
                    placeholder="Detalles sobre la prestación realizada, condiciones especiales, etc."
                    maxLength={500}
                    showCount
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    icon={<CheckCircleOutlined />}
                    loading={loading}
                    block
                  >
                    Validar Token
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </>
        ) : (
          <Card>
            <Result
              status="success"
              icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              title="¡Token Validado Exitosamente!"
              subTitle="La prestación ha sido consumida y registrada en el sistema"
              extra={[
                <Button
                  key="nueva"
                  type="primary"
                  size="large"
                  onClick={handleNuevaValidacion}
                >
                  Validar Otro Token
                </Button>
              ]}
            />

            <Divider />

            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <Title level={4}>
                <FileTextOutlined /> Detalle del Consumo
              </Title>

              <Row gutter={16}>
                <Col span={8}>
                  <Card size="small" style={{ background: '#f0f5ff' }}>
                    <Statistic
                      title="Token Validado"
                      value={validacionExitosa.token}
                      valueStyle={{
                        fontSize: '20px',
                        color: '#1890ff',
                        fontWeight: 'bold',
                        letterSpacing: '2px'
                      }}
                    />
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" style={{ background: '#f6ffed' }}>
                    <Statistic
                      title="Consumidas"
                      value={validacionExitosa.prestacion.cantidad_consumida}
                      valueStyle={{ color: '#52c41a' }}
                      prefix={<CheckCircleOutlined />}
                    />
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" style={{ background: '#fff7e6' }}>
                    <Statistic
                      title="Restantes"
                      value={validacionExitosa.prestacion.cantidad_restante}
                      valueStyle={{ color: '#fa8c16' }}
                      prefix={<ClockCircleOutlined />}
                    />
                  </Card>
                </Col>
              </Row>

              <Descriptions bordered column={1} size="middle">
                <Descriptions.Item
                  label={<><UserOutlined /> Paciente</>}
                  labelStyle={{ fontWeight: 600, width: '200px' }}
                >
                  <Space direction="vertical" size={0}>
                    <Text strong style={{ fontSize: '16px' }}>
                      {validacionExitosa.paciente.nombre}
                    </Text>
                    <Text type="secondary">DNI: {validacionExitosa.paciente.dni}</Text>
                  </Space>
                </Descriptions.Item>

                <Descriptions.Item
                  label={<><FileTextOutlined /> Código Prestación</>}
                  labelStyle={{ fontWeight: 600 }}
                >
                  <Tag color="blue" style={{ fontSize: '14px', padding: '4px 12px' }}>
                    {validacionExitosa.prestacion.codigo}
                  </Tag>
                </Descriptions.Item>

                <Descriptions.Item
                  label="Descripción"
                  labelStyle={{ fontWeight: 600 }}
                >
                  <Text>{validacionExitosa.prestacion.descripcion}</Text>
                </Descriptions.Item>

                <Descriptions.Item
                  label="Autorizadas"
                  labelStyle={{ fontWeight: 600 }}
                >
                  <Tag color="geekblue" style={{ fontSize: '14px' }}>
                    {validacionExitosa.prestacion.cantidad_autorizada} prestaciones
                  </Tag>
                </Descriptions.Item>

                <Descriptions.Item
                  label="Fecha de Consumo"
                  labelStyle={{ fontWeight: 600 }}
                >
                  <Text strong>
                    {new Date(validacionExitosa.fecha_consumo).toLocaleString('es-AR', {
                      dateStyle: 'full',
                      timeStyle: 'short'
                    })}
                  </Text>
                </Descriptions.Item>
              </Descriptions>

              <Alert
                message="Registro Exitoso"
                description="El consumo de esta prestación ha sido registrado correctamente en el sistema. El paciente y el auditor recibirán una notificación automática."
                type="success"
                showIcon
              />
            </Space>
          </Card>
        )}
      </Space>
    </div>
  );
};

export default ValidarToken;
