import { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Switch,
  Button,
  Space,
  message,
  Divider,
  Row,
  Col,
  Typography,
  Select,
  InputNumber,
  Alert,
} from 'antd';
import {
  SettingOutlined,
  BellOutlined,
  MailOutlined,
  SaveOutlined,
  GlobalOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import useAuthStore from '../store/useAuthStore';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const Configuracion = () => {
  const user = useAuthStore((state) => state.user);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSave = async (values) => {
    setLoading(true);
    try {
      // Aquí guardarías la configuración en localStorage o backend
      localStorage.setItem('userConfig', JSON.stringify(values));
      message.success('Configuración guardada exitosamente');
    } catch (error) {
      message.error('Error al guardar configuración');
    } finally {
      setLoading(false);
    }
  };

  // Cargar configuración guardada
  useState(() => {
    const savedConfig = localStorage.getItem('userConfig');
    if (savedConfig) {
      form.setFieldsValue(JSON.parse(savedConfig));
    } else {
      // Valores por defecto
      form.setFieldsValue({
        notificaciones_email: true,
        notificaciones_sistema: true,
        notificaciones_solicitudes: true,
        notificaciones_aprobaciones: true,
        idioma: 'es',
        zona_horaria: 'America/Argentina/Buenos_Aires',
        items_por_pagina: 10,
        tema: 'light',
      });
    }
  }, []);

  return (
    <div className="p-6">
      <Title level={2}>
        <SettingOutlined /> Configuración
      </Title>
      <Text type="secondary">
        Personaliza tu experiencia en el sistema APROOS
      </Text>

      <Row gutter={24} className="mt-6">
        <Col xs={24} lg={12}>
          {/* Notificaciones */}
          <Card title={<><BellOutlined /> Notificaciones</>} className="mb-4">
            <Form form={form} layout="vertical" onFinish={handleSave}>
              <Paragraph type="secondary">
                Configura cómo y cuándo deseas recibir notificaciones
              </Paragraph>

              <Form.Item
                name="notificaciones_email"
                label="Notificaciones por Email"
                valuePropName="checked"
              >
                <Switch
                  checkedChildren="Activado"
                  unCheckedChildren="Desactivado"
                />
              </Form.Item>

              <Form.Item
                name="notificaciones_sistema"
                label="Notificaciones en el Sistema"
                valuePropName="checked"
              >
                <Switch
                  checkedChildren="Activado"
                  unCheckedChildren="Desactivado"
                />
              </Form.Item>

              <Divider />

              <Text strong>Notificar cuando:</Text>

              <Form.Item
                name="notificaciones_solicitudes"
                label="Se crea una nueva solicitud"
                valuePropName="checked"
                className="mt-3"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="notificaciones_aprobaciones"
                label="Se aprueba/rechaza una solicitud"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="notificaciones_asignaciones"
                label="Se me asigna una tarea"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="notificaciones_comentarios"
                label="Hay nuevos comentarios"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Form>
          </Card>

          {/* Preferencias de Email */}
          <Card title={<><MailOutlined /> Preferencias de Email</>}>
            <Form form={form} layout="vertical">
              <Form.Item
                name="email_frecuencia"
                label="Frecuencia de resumen de emails"
              >
                <Select>
                  <Option value="inmediato">Inmediato</Option>
                  <Option value="diario">Resumen diario</Option>
                  <Option value="semanal">Resumen semanal</Option>
                  <Option value="nunca">Nunca</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="email_hora"
                label="Hora preferida para recibir resumen"
              >
                <Select>
                  <Option value="08:00">08:00 AM</Option>
                  <Option value="12:00">12:00 PM</Option>
                  <Option value="18:00">06:00 PM</Option>
                  <Option value="20:00">08:00 PM</Option>
                </Select>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          {/* Preferencias del Sistema */}
          <Card title={<><GlobalOutlined /> Preferencias del Sistema</>} className="mb-4">
            <Form form={form} layout="vertical">
              <Form.Item name="idioma" label="Idioma">
                <Select>
                  <Option value="es">Español</Option>
                  <Option value="en">English</Option>
                  <Option value="pt">Português</Option>
                </Select>
              </Form.Item>

              <Form.Item name="zona_horaria" label="Zona Horaria">
                <Select>
                  <Option value="America/Argentina/Buenos_Aires">
                    Argentina (GMT-3)
                  </Option>
                  <Option value="America/Sao_Paulo">Brasil (GMT-3)</Option>
                  <Option value="America/Santiago">Chile (GMT-3)</Option>
                  <Option value="America/Bogota">Colombia (GMT-5)</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="items_por_pagina"
                label="Items por página en tablas"
              >
                <InputNumber min={5} max={100} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item name="tema" label="Tema de la interfaz">
                <Select>
                  <Option value="light">Claro</Option>
                  <Option value="dark">Oscuro</Option>
                  <Option value="auto">Automático</Option>
                </Select>
              </Form.Item>

              <Divider />

              <Form.Item
                name="mostrar_tutorial"
                label="Mostrar tutorial al iniciar"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="confirmaciones"
                label="Pedir confirmación en acciones importantes"
                valuePropName="checked"
              >
                <Switch defaultChecked />
              </Form.Item>
            </Form>
          </Card>

          {/* Información del Sistema */}
          <Card title={<><ClockCircleOutlined /> Información del Sistema</>}>
            <Space direction="vertical" className="w-full">
              <div>
                <Text strong>Versión:</Text>
                <Text className="ml-2">1.0.0</Text>
              </div>

              <div>
                <Text strong>Última actualización:</Text>
                <Text className="ml-2">
                  {new Date().toLocaleDateString('es-AR')}
                </Text>
              </div>

              <div>
                <Text strong>Usuario:</Text>
                <Text className="ml-2">
                  {user?.nombre} {user?.apellido}
                </Text>
              </div>

              <div>
                <Text strong>Rol:</Text>
                <Text className="ml-2">{user?.roles?.[0]}</Text>
              </div>

              <Divider />

              <Alert
                message="Información"
                description="La configuración se guarda automáticamente en tu navegador. Si cambias de dispositivo, deberás configurar nuevamente tus preferencias."
                type="info"
                showIcon
              />
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Botón guardar flotante */}
      <div className="fixed bottom-8 right-8">
        <Button
          type="primary"
          size="large"
          icon={<SaveOutlined />}
          onClick={() => form.submit()}
          loading={loading}
          style={{
            boxShadow: '0 4px 12px rgba(27, 163, 156, 0.4)',
          }}
        >
          Guardar Configuración
        </Button>
      </div>
    </div>
  );
};

export default Configuracion;
