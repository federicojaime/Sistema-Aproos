import { Form, Input, DatePicker, Row, Col, Button, Card, Divider } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import CarritoPrestaciones from '../CarritoPrestaciones';

const Step4PrestadoresDII = ({ form, prestadoresDII, setPrestadoresDII, prestacionesDII, setPrestacionesDII }) => {
  const agregarPrestador = () => {
    const nuevoPrestador = {
      index: prestadoresDII.length,
      razon_social: '',
      cuit: '',
      direccion: '',
      localidad: '',
      responsable_nombre: '',
      telefono: '',
      email: '',
      fecha_inicio_prestacion: null,
    };
    setPrestadoresDII([...prestadoresDII, nuevoPrestador]);
  };

  const eliminarPrestador = (index) => {
    const nuevosPrestadores = prestadoresDII.filter((_, i) => i !== index);
    // Reindexar
    nuevosPrestadores.forEach((p, i) => p.index = i);
    setPrestadoresDII(nuevosPrestadores);

    // Eliminar prestaciones de este prestador
    const nuevasPrestaciones = prestacionesDII.filter(p => p.prestador_index !== index);
    setPrestacionesDII(nuevasPrestaciones);
  };

  const actualizarPrestador = (index, field, value) => {
    const nuevosPrestadores = [...prestadoresDII];
    nuevosPrestadores[index][field] = value;
    setPrestadoresDII(nuevosPrestadores);
  };

  // Si ya hay prestadores (auto-cargados desde el usuario proveedor), solo mostrar el carrito
  const tienePrestadorAutoCargado = prestadoresDII.length > 0 && (
    prestadoresDII[0].id_prestador_dii ||
    prestadoresDII[0].id_usuario // Si tiene id_usuario es porque viene del proveedor auto-cargado
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h3 style={{ margin: 0, color: '#1BA39C' }}>AGRUPADOR DII - Prestadores Institucionales</h3>
        {!tienePrestadorAutoCargado && (
          <Button type="dashed" icon={<PlusOutlined />} onClick={agregarPrestador}>
            Agregar Prestador DII
          </Button>
        )}
      </div>

      {!tienePrestadorAutoCargado && prestadoresDII.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <p style={{ color: '#999', marginBottom: 16 }}>No hay prestadores DII agregados</p>
          <Button type="primary" icon={<PlusOutlined />} onClick={agregarPrestador}>
            Agregar Primer Prestador DII
          </Button>
        </div>
      )}

      {!tienePrestadorAutoCargado && prestadoresDII.map((prestador, index) => (
        <Card
          key={index}
          title={`Prestador DII #${index + 1}`}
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
              <Form.Item label="Razón Social" required>
                <Input
                  placeholder="Nombre de la institución"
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
              <Form.Item label="Dirección de la Institución">
                <Input
                  placeholder="Dirección"
                  value={prestador.direccion}
                  onChange={(e) => actualizarPrestador(index, 'direccion', e.target.value)}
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
              <Form.Item label="Responsable Institucional">
                <Input
                  placeholder="Nombre y apellido"
                  value={prestador.responsable_nombre}
                  onChange={(e) => actualizarPrestador(index, 'responsable_nombre', e.target.value)}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Teléfono">
                <Input
                  placeholder="Teléfono"
                  value={prestador.telefono}
                  onChange={(e) => actualizarPrestador(index, 'telefono', e.target.value)}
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

      {prestadoresDII.length === 0 && (
        <Card style={{ textAlign: 'center', padding: 40, background: '#fafafa' }}>
          <p style={{ color: '#999', marginBottom: 16 }}>
            No hay prestadores DII agregados
          </p>
          <Button type="primary" icon={<PlusOutlined />} onClick={agregarPrestador}>
            Agregar Primer Prestador DII
          </Button>
        </Card>
      )}

      <Divider />

      <CarritoPrestaciones
        tipoPrestador="DII"
        prestadores={prestadoresDII}
        value={prestacionesDII}
        onChange={setPrestacionesDII}
      />
    </div>
  );
};

export default Step4PrestadoresDII;
