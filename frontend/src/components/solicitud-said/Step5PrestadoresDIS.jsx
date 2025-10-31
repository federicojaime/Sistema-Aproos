import { Form, Input, DatePicker, Row, Col, Button, Card, Divider } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import CarritoPrestaciones from '../CarritoPrestaciones';

const Step5PrestadoresDIS = ({ form, prestadoresDIS, setPrestadoresDIS, prestacionesDIS, setPrestacionesDIS }) => {
  const agregarPrestador = () => {
    const nuevoPrestador = {
      index: prestadoresDIS.length,
      razon_social: '',
      cuit: '',
      direccion_atencion: '',
      localidad: '',
      telefono_1: '',
      telefono_2: '',
      email: '',
      fecha_inicio_prestacion: null,
    };
    setPrestadoresDIS([...prestadoresDIS, nuevoPrestador]);
  };

  const eliminarPrestador = (index) => {
    const nuevosPrestadores = prestadoresDIS.filter((_, i) => i !== index);
    nuevosPrestadores.forEach((p, i) => p.index = i);
    setPrestadoresDIS(nuevosPrestadores);

    const nuevasPrestaciones = prestacionesDIS.filter(p => p.prestador_index !== index);
    setPrestacionesDIS(nuevasPrestaciones);
  };

  const actualizarPrestador = (index, field, value) => {
    const nuevosPrestadores = [...prestadoresDIS];
    nuevosPrestadores[index][field] = value;
    setPrestadoresDIS(nuevosPrestadores);
  };

  // Si ya hay prestadores (auto-cargados desde el usuario proveedor), solo mostrar el carrito
  const tienePrestadorAutoCargado = prestadoresDIS.length > 0 && (
    prestadoresDIS[0].id_prestador_dis ||
    prestadoresDIS[0].id_usuario // Si tiene id_usuario es porque viene del proveedor auto-cargado
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h3 style={{ margin: 0, color: '#1BA39C' }}>AGRUPADOR DIS - Prestadores Individuales</h3>
        {!tienePrestadorAutoCargado && (
          <Button type="dashed" icon={<PlusOutlined />} onClick={agregarPrestador}>
            Agregar Prestador DIS
          </Button>
        )}
      </div>

      {!tienePrestadorAutoCargado && prestadoresDIS.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <p style={{ color: '#999', marginBottom: 16 }}>No hay prestadores DIS agregados</p>
          <Button type="primary" icon={<PlusOutlined />} onClick={agregarPrestador}>
            Agregar Primer Prestador DIS
          </Button>
        </div>
      )}

      {!tienePrestadorAutoCargado && prestadoresDIS.map((prestador, index) => (
        <Card
          key={index}
          title={`Prestador DIS #${index + 1}`}
          extra={
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => eliminarPrestador(index)}
            >
              Eliminar
            </Button>
          }
          style={{ marginBottom: 16 }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Razón Social / Nombre" required>
                <Input
                  placeholder="Nombre del prestador"
                  value={prestador.razon_social}
                  onChange={(e) => actualizarPrestador(index, 'razon_social', e.target.value)}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="CUIT" required>
                <Input
                  placeholder="CUIT sin guiones"
                  value={prestador.cuit}
                  onChange={(e) => actualizarPrestador(index, 'cuit', e.target.value)}
                  maxLength={11}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Dirección Real de Atención del Afiliado">
                <Input
                  placeholder="Dirección donde se realiza la atención"
                  value={prestador.direccion_atencion}
                  onChange={(e) => actualizarPrestador(index, 'direccion_atencion', e.target.value)}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Localidad">
                <Input
                  placeholder="Localidad"
                  value={prestador.localidad}
                  onChange={(e) => actualizarPrestador(index, 'localidad', e.target.value)}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Teléfono de Contacto 1">
                <Input
                  placeholder="Teléfono principal"
                  value={prestador.telefono_1}
                  onChange={(e) => actualizarPrestador(index, 'telefono_1', e.target.value)}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Teléfono de Contacto 2">
                <Input
                  placeholder="Teléfono alternativo"
                  value={prestador.telefono_2}
                  onChange={(e) => actualizarPrestador(index, 'telefono_2', e.target.value)}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Email">
                <Input
                  placeholder="email@ejemplo.com"
                  value={prestador.email}
                  onChange={(e) => actualizarPrestador(index, 'email', e.target.value)}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Fecha de Inicio de la Prestación">
            <DatePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              placeholder="Seleccione fecha"
              value={prestador.fecha_inicio_prestacion}
              onChange={(date) => actualizarPrestador(index, 'fecha_inicio_prestacion', date)}
            />
          </Form.Item>
        </Card>
      ))}

      {prestadoresDIS.length === 0 && (
        <Card style={{ textAlign: 'center', padding: 40, background: '#fafafa' }}>
          <p style={{ color: '#999', marginBottom: 16 }}>
            No hay prestadores DIS agregados
          </p>
          <Button type="primary" icon={<PlusOutlined />} onClick={agregarPrestador}>
            Agregar Primer Prestador DIS
          </Button>
        </Card>
      )}

      <Divider />

      <CarritoPrestaciones
        tipoPrestador="DIS"
        prestadores={prestadoresDIS}
        value={prestacionesDIS}
        onChange={setPrestacionesDIS}
      />
    </div>
  );
};

export default Step5PrestadoresDIS;
