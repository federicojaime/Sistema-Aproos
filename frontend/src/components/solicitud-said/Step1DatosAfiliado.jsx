import { Form, Input, DatePicker, Row, Col } from 'antd';
import dayjs from 'dayjs';

const Step1DatosAfiliado = ({ paciente }) => {
  return (
    <div>
      <h3 style={{ marginBottom: 24, color: '#1BA39C' }}>Datos del Afiliado Beneficiario</h3>

      {/* Campo oculto para preservar id_paciente */}
      <Form.Item name={['afiliado', 'id_paciente']} hidden>
        <Input />
      </Form.Item>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Apellido"
            name={['afiliado', 'apellido_afiliado']}
            rules={[{ required: true, message: 'Apellido requerido' }]}
          >
            <Input placeholder="Apellido del afiliado" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Nombre"
            name={['afiliado', 'nombre_afiliado']}
            rules={[{ required: true, message: 'Nombre requerido' }]}
          >
            <Input placeholder="Nombre del afiliado" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            label="DNI"
            name={['afiliado', 'dni_afiliado']}
            rules={[{ required: true, message: 'DNI requerido' }]}
          >
            <Input placeholder="DNI sin puntos" disabled={!!paciente} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label="N° de Afiliado"
            name={['afiliado', 'numero_afiliado']}
          >
            <Input placeholder="Número de afiliado" disabled={!!paciente} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label="Fecha de Nacimiento"
            name={['afiliado', 'fecha_nacimiento']}
          >
            <DatePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              placeholder="Seleccione fecha"
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={16}>
          <Form.Item
            label="Dirección de Domicilio Real"
            name={['afiliado', 'direccion_domicilio']}
            rules={[{ required: true, message: 'Dirección requerida' }]}
          >
            <Input placeholder="Calle, número, piso, depto" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label="Localidad"
            name={['afiliado', 'localidad']}
            rules={[{ required: true, message: 'Localidad requerida' }]}
          >
            <Input placeholder="Localidad" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            label="Teléfono de Contacto 1"
            name={['afiliado', 'telefono_contacto_1']}
            rules={[{ required: true, message: 'Teléfono requerido' }]}
          >
            <Input placeholder="Ej: 1234567890" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label="Teléfono de Contacto 2"
            name={['afiliado', 'telefono_contacto_2']}
          >
            <Input placeholder="Teléfono alternativo" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label="Email"
            name={['afiliado', 'email']}
            rules={[{ type: 'email', message: 'Email inválido' }]}
          >
            <Input placeholder="email@ejemplo.com" />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );
};

export default Step1DatosAfiliado;
