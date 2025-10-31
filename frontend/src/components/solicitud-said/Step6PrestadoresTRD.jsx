import { Form, Input, DatePicker, InputNumber, Row, Col, Button, Card, Divider, Table, Select, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useState } from 'react';
import CarritoPrestaciones from '../CarritoPrestaciones';

const { Option } = Select;

const Step6PrestadoresTRD = ({ form, prestadoresTRD, setPrestadoresTRD, prestacionesTRD, setPrestacionesTRD }) => {
  const agregarPrestador = () => {
    const nuevoPrestador = {
      index: prestadoresTRD.length,
      razon_social: '',
      cuit: '',
      fecha_venc_rugepresa: null,
      cantidad_vehiculos: null,
      direccion: '',
      localidad: '',
      telefono_1: '',
      telefono_2: '',
      email: '',
      fecha_inicio_prestacion: null,
      rutas: [],
    };
    setPrestadoresTRD([...prestadoresTRD, nuevoPrestador]);
  };

  const eliminarPrestador = (index) => {
    const nuevosPrestadores = prestadoresTRD.filter((_, i) => i !== index);
    nuevosPrestadores.forEach((p, i) => p.index = i);
    setPrestadoresTRD(nuevosPrestadores);

    const nuevasPrestaciones = prestacionesTRD.filter(p => p.prestador_index !== index);
    setPrestacionesTRD(nuevasPrestaciones);
  };

  const actualizarPrestador = (index, field, value) => {
    const nuevosPrestadores = [...prestadoresTRD];
    nuevosPrestadores[index][field] = value;
    setPrestadoresTRD(nuevosPrestadores);
  };

  // Si ya hay prestadores (auto-cargados desde el usuario proveedor), solo mostrar el carrito
  const tienePrestadorAutoCargado = prestadoresTRD.length > 0 && (
    prestadoresTRD[0].id_prestador_trd ||
    prestadoresTRD[0].id_usuario // Si tiene id_usuario es porque viene del proveedor auto-cargado
  );

  const agregarRuta = (prestadorIndex) => {
    const nuevosPrestadores = [...prestadoresTRD];
    const nuevaRuta = {
      key: Date.now(),
      domicilio_afiliado: '',
      domicilio_prestacion: '',
      nombre_institucion: '',
      dias_semana: [],
      horarios: '',
      dependencia: 'NO',
      cantidad_km: null,
      cantidad_km_autorizados: null,
    };
    nuevosPrestadores[prestadorIndex].rutas.push(nuevaRuta);
    setPrestadoresTRD(nuevosPrestadores);
  };

  const eliminarRuta = (prestadorIndex, rutaKey) => {
    const nuevosPrestadores = [...prestadoresTRD];
    nuevosPrestadores[prestadorIndex].rutas = nuevosPrestadores[prestadorIndex].rutas.filter(r => r.key !== rutaKey);
    setPrestadoresTRD(nuevosPrestadores);
  };

  const actualizarRuta = (prestadorIndex, rutaKey, field, value) => {
    const nuevosPrestadores = [...prestadoresTRD];
    const ruta = nuevosPrestadores[prestadorIndex].rutas.find(r => r.key === rutaKey);
    if (ruta) {
      ruta[field] = value;
      setPrestadoresTRD(nuevosPrestadores);
    }
  };

  const columnasRutas = (prestadorIndex) => [
    {
      title: 'Domicilio Afiliado',
      dataIndex: 'domicilio_afiliado',
      key: 'domicilio_afiliado',
      width: 200,
      render: (text, record) => (
        <Input
          placeholder="Domicilio de origen"
          value={text}
          onChange={(e) => actualizarRuta(prestadorIndex, record.key, 'domicilio_afiliado', e.target.value)}
        />
      ),
    },
    {
      title: 'Domicilio Prestación',
      dataIndex: 'domicilio_prestacion',
      key: 'domicilio_prestacion',
      width: 200,
      render: (text, record) => (
        <Input
          placeholder="Domicilio de destino"
          value={text}
          onChange={(e) => actualizarRuta(prestadorIndex, record.key, 'domicilio_prestacion', e.target.value)}
        />
      ),
    },
    {
      title: 'Institución',
      dataIndex: 'nombre_institucion',
      key: 'nombre_institucion',
      width: 150,
      render: (text, record) => (
        <Input
          placeholder="Nombre institución"
          value={text}
          onChange={(e) => actualizarRuta(prestadorIndex, record.key, 'nombre_institucion', e.target.value)}
        />
      ),
    },
    {
      title: 'Días',
      dataIndex: 'dias_semana',
      key: 'dias_semana',
      width: 200,
      render: (dias, record) => (
        <Select
          mode="multiple"
          placeholder="Días"
          value={dias}
          onChange={(value) => actualizarRuta(prestadorIndex, record.key, 'dias_semana', value)}
          style={{ width: '100%' }}
        >
          <Option value="Lunes">Lunes</Option>
          <Option value="Martes">Martes</Option>
          <Option value="Miércoles">Miércoles</Option>
          <Option value="Jueves">Jueves</Option>
          <Option value="Viernes">Viernes</Option>
          <Option value="Sábado">Sábado</Option>
          <Option value="Domingo">Domingo</Option>
        </Select>
      ),
    },
    {
      title: 'Horarios',
      dataIndex: 'horarios',
      key: 'horarios',
      width: 120,
      render: (text, record) => (
        <Input
          placeholder="Ej: 08:00-12:00"
          value={text}
          onChange={(e) => actualizarRuta(prestadorIndex, record.key, 'horarios', e.target.value)}
        />
      ),
    },
    {
      title: 'Dependencia',
      dataIndex: 'dependencia',
      key: 'dependencia',
      width: 100,
      render: (text, record) => (
        <Select
          value={text}
          onChange={(value) => actualizarRuta(prestadorIndex, record.key, 'dependencia', value)}
          style={{ width: '100%' }}
        >
          <Option value="SI">Sí</Option>
          <Option value="NO">No</Option>
        </Select>
      ),
    },
    {
      title: 'KM',
      dataIndex: 'cantidad_km',
      key: 'cantidad_km',
      width: 100,
      render: (text, record) => (
        <InputNumber
          placeholder="KM"
          value={text}
          onChange={(value) => actualizarRuta(prestadorIndex, record.key, 'cantidad_km', value)}
          min={0}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      width: 80,
      fixed: 'right',
      render: (_, record) => (
        <Popconfirm
          title="¿Eliminar ruta?"
          onConfirm={() => eliminarRuta(prestadorIndex, record.key)}
        >
          <Button type="text" danger icon={<DeleteOutlined />} size="small" />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h3 style={{ margin: 0, color: '#1BA39C' }}>AGRUPADOR TRD - Prestadores de Transporte</h3>
        {!tienePrestadorAutoCargado && (
          <Button type="dashed" icon={<PlusOutlined />} onClick={agregarPrestador}>
            Agregar Prestador TRD
          </Button>
        )}
      </div>

      {!tienePrestadorAutoCargado && prestadoresTRD.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <p style={{ color: '#999', marginBottom: 16 }}>No hay prestadores TRD agregados</p>
          <Button type="primary" icon={<PlusOutlined />} onClick={agregarPrestador}>
            Agregar Primer Prestador TRD
          </Button>
        </div>
      )}

      {!tienePrestadorAutoCargado && prestadoresTRD.map((prestador, index) => (
        <Card
          key={index}
          title={`Prestador TRD #${index + 1}`}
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
                  placeholder="Nombre de la empresa de transporte"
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
              <Form.Item label="Fecha Vencimiento RUGEPRESA">
                <DatePicker
                  style={{ width: '100%' }}
                  format="DD/MM/YYYY"
                  placeholder="Seleccione fecha"
                  value={prestador.fecha_venc_rugepresa}
                  onChange={(date) => actualizarPrestador(index, 'fecha_venc_rugepresa', date)}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Cantidad de Vehículos Autorizados">
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Cantidad"
                  value={prestador.cantidad_vehiculos}
                  onChange={(value) => actualizarPrestador(index, 'cantidad_vehiculos', value)}
                  min={0}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Dirección">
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
              <Form.Item label="Teléfono 1">
                <Input
                  placeholder="Teléfono"
                  value={prestador.telefono_1}
                  onChange={(e) => actualizarPrestador(index, 'telefono_1', e.target.value)}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Teléfono 2">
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

          <Divider>Rutas de Transporte</Divider>

          <Button
            type="dashed"
            icon={<PlusOutlined />}
            onClick={() => agregarRuta(index)}
            style={{ marginBottom: 16 }}
          >
            Agregar Ruta
          </Button>

          <Table
            columns={columnasRutas(index)}
            dataSource={prestador.rutas}
            pagination={false}
            scroll={{ x: 1200 }}
            locale={{ emptyText: 'No hay rutas configuradas' }}
            size="small"
          />
        </Card>
      ))}

      {prestadoresTRD.length === 0 && (
        <Card style={{ textAlign: 'center', padding: 40, background: '#fafafa' }}>
          <p style={{ color: '#999', marginBottom: 16 }}>
            No hay prestadores TRD agregados
          </p>
          <Button type="primary" icon={<PlusOutlined />} onClick={agregarPrestador}>
            Agregar Primer Prestador TRD
          </Button>
        </Card>
      )}

      <Divider />

      <CarritoPrestaciones
        tipoPrestador="TRD"
        prestadores={prestadoresTRD}
        value={prestacionesTRD}
        onChange={setPrestacionesTRD}
      />
    </div>
  );
};

export default Step6PrestadoresTRD;
