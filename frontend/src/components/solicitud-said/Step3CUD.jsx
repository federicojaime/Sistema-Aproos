import { Form, Input, DatePicker, Row, Col } from 'antd';

const { TextArea } = Input;

const Step3CUD = () => {
  return (
    <div>
      <h3 style={{ marginBottom: 24, color: '#1BA39C' }}>Certificado Único de Discapacidad (CUD)</h3>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Número de CUD"
            name={['cud', 'cud_numero']}
            rules={[{ required: true, message: 'Número de CUD requerido' }]}
          >
            <Input placeholder="Ingrese el número de CUD" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Fecha de Vencimiento / Plazo de Validez"
            name={['cud', 'cud_fecha_vencimiento']}
          >
            <DatePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              placeholder="Seleccione fecha de vencimiento"
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        label="Plazo de Validez (Descripción)"
        name={['cud', 'cud_plazo_validez']}
        help="Ej: Permanente, 2 años, etc."
      >
        <Input placeholder="Descripción del plazo de validez" />
      </Form.Item>

      <Form.Item
        label="Orientación Prestacional"
        name={['cud', 'orientacion_prestacional']}
        help="Descripción de la orientación prestacional indicada en el CUD"
      >
        <TextArea
          rows={4}
          placeholder="Describa la orientación prestacional indicada en el Certificado Único de Discapacidad"
        />
      </Form.Item>
    </div>
  );
};

export default Step3CUD;
