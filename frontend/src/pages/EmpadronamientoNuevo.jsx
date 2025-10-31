import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Form,
  Input,
  Button,
  Space,
  Typography,
  message,
  DatePicker,
  Divider,
} from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { empadronamientoService } from '../config/api';

const { Title } = Typography;
const { TextArea } = Input;

const EmpadronamientoNuevo = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    try {
      setLoading(true);

      // Formatear fechas
      const data = {
        ...values,
        cud_fecha_vencimiento: values.cud_fecha_vencimiento?.format('YYYY-MM-DD'),
      };

      const response = await empadronamientoService.create(data);
      message.success('Solicitud creada exitosamente');

      // Redirigir al detalle
      navigate(`/empadronamiento/${response.data.data.id_empadronamiento}`);
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al crear solicitud');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/empadronamiento')}
          >
            Volver
          </Button>
          <Title level={2} className="!mb-0">
            Nueva Solicitud de Empadronamiento
          </Title>
        </Space>
      </div>

      {/* Formulario */}
      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          autoComplete="off"
        >
          <Divider orientation="left">Datos del Paciente</Divider>

          <Form.Item
            name="id_paciente"
            label="ID del Paciente"
            rules={[
              {
                required: true,
                message: 'Por favor ingrese el ID del paciente',
              },
            ]}
            tooltip="Busque el paciente en el sistema y utilice su ID"
          >
            <Input placeholder="ID del paciente" type="number" />
          </Form.Item>

          <Divider orientation="left">Certificado Único de Discapacidad (CUD)</Divider>

          <Form.Item
            name="cud_numero"
            label="Número de CUD"
            rules={[
              {
                required: true,
                message: 'Por favor ingrese el número de CUD',
              },
            ]}
          >
            <Input placeholder="Número de CUD" />
          </Form.Item>

          <Form.Item
            name="cud_fecha_vencimiento"
            label="Fecha de Vencimiento del CUD"
          >
            <DatePicker
              className="w-full"
              format="DD/MM/YYYY"
              placeholder="Seleccione la fecha"
            />
          </Form.Item>

          <Form.Item name="cud_plazo_validez" label="Plazo de Validez">
            <Input placeholder="Ej: Permanente, 2 años, etc." />
          </Form.Item>

          <Form.Item
            name="orientacion_prestacional"
            label="Orientación Prestacional"
          >
            <TextArea
              rows={4}
              placeholder="Describa la orientación prestacional indicada en el CUD"
            />
          </Form.Item>

          <Divider orientation="left">Observaciones</Divider>

          <Form.Item name="observaciones" label="Observaciones Generales">
            <TextArea
              rows={4}
              placeholder="Observaciones adicionales sobre la solicitud"
            />
          </Form.Item>

          {/* Botones */}
          <Form.Item className="!mb-0 !mt-6">
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={loading}
                size="large"
              >
                Guardar Solicitud
              </Button>
              <Button
                onClick={() => navigate('/empadronamiento')}
                size="large"
              >
                Cancelar
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default EmpadronamientoNuevo;
