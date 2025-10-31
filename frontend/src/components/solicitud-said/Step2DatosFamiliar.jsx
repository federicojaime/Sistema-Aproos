import { Form, Input, Row, Col, Select } from 'antd';

const { Option } = Select;

const Step2DatosFamiliar = () => {
  return (
    <div>
      <h3 style={{ marginBottom: 24, color: '#1BA39C' }}>Datos del Familiar Responsable</h3>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Apellido"
            name={['familiar', 'familiar_apellido']}
          >
            <Input placeholder="Apellido del familiar" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Nombre"
            name={['familiar', 'familiar_nombre']}
          >
            <Input placeholder="Nombre del familiar" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Vínculo con el Afiliado"
            name={['familiar', 'familiar_vinculo']}
          >
            <Select placeholder="Seleccione el vínculo">
              <Option value="PADRE">Padre</Option>
              <Option value="MADRE">Madre</Option>
              <Option value="TUTOR">Tutor/a Legal</Option>
              <Option value="HIJO">Hijo/a</Option>
              <Option value="CONYUGE">Cónyuge</Option>
              <Option value="HERMANO">Hermano/a</Option>
              <Option value="OTRO">Otro</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Localidad"
            name={['familiar', 'familiar_localidad']}
          >
            <Input placeholder="Localidad" />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        label="Dirección / Domicilio Real"
        name={['familiar', 'familiar_direccion']}
      >
        <Input placeholder="Calle, número, piso, depto" />
      </Form.Item>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            label="Teléfono de Contacto 1"
            name={['familiar', 'familiar_telefono_1']}
          >
            <Input placeholder="Teléfono principal" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label="Teléfono de Contacto 2"
            name={['familiar', 'familiar_telefono_2']}
          >
            <Input placeholder="Teléfono alternativo" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label="Email"
            name={['familiar', 'familiar_email']}
            rules={[{ type: 'email', message: 'Email inválido' }]}
          >
            <Input placeholder="email@ejemplo.com" />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );
};

export default Step2DatosFamiliar;
