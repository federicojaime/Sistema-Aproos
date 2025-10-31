import { useState, useEffect } from 'react';
import { Table, Button, InputNumber, Select, Modal, Form, message, Tag, Popconfirm, Input } from 'antd';
import { PlusOutlined, DeleteOutlined, ShoppingCartOutlined, SearchOutlined } from '@ant-design/icons';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { Option } = Select;

const CarritoPrestaciones = ({ tipoPrestador, prestadores, value = [], onChange }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [prestaciones, setPrestaciones] = useState([]);
  const [loadingPrestaciones, setLoadingPrestaciones] = useState(false);
  const [filteredPrestaciones, setFilteredPrestaciones] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const user = useAuthStore((state) => state.user);
  const esProveedor = user?.roles?.includes('PROVEEDOR') || user?.roles?.includes('PROVEEDOR_ADMIN');
  const puedeVerPrecios = !esProveedor; // Admin y auditores pueden ver precios

  useEffect(() => {
    fetchPrestaciones();
  }, []);

  const fetchPrestaciones = async () => {
    setLoadingPrestaciones(true);
    try {
      const response = await api.get('/nomenclador?activo=true');
      setPrestaciones(response.data.data);
      setFilteredPrestaciones(response.data.data);
    } catch (error) {
      message.error('Error al cargar nomenclador');
    } finally {
      setLoadingPrestaciones(false);
    }
  };

  const handleSearchPrestacion = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredPrestaciones(prestaciones);
      return;
    }

    const searchLower = value.toLowerCase();
    const filtered = prestaciones.filter(p =>
      p.codigo.toLowerCase().includes(searchLower) ||
      p.descripcion.toLowerCase().includes(searchLower)
    );
    setFilteredPrestaciones(filtered);
  };

  const handleEliminarPrestacion = (key) => {
    const nuevoCarrito = value.filter(item => item.key !== key);
    onChange(nuevoCarrito);
    message.success('Prestación eliminada');
  };

  // Columnas base que siempre se muestran
  const baseColumns = [
    {
      title: 'Código',
      dataIndex: 'codigo_prestacion',
      key: 'codigo',
      width: 100,
    },
    {
      title: 'Descripción',
      dataIndex: 'descripcion_prestacion',
      key: 'descripcion',
      ellipsis: true,
    },
  ];

  // Columnas de precios (solo para admin y auditores)
  const precioColumns = puedeVerPrecios ? [
    {
      title: 'Valor Unit.',
      dataIndex: 'valor_unitario',
      key: 'valor',
      width: 120,
      render: (valor) => `$ ${parseFloat(valor || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
    },
  ] : [];

  // Columnas restantes
  const restColumns = [
    {
      title: 'Mes Inicio',
      dataIndex: 'mes_inicio',
      key: 'mes_inicio',
      width: 120,
      render: (mes) => (
        <Tag color="cyan" style={{ fontWeight: 500 }}>
          {mes}
        </Tag>
      ),
    },
    {
      title: 'Frec. Mensual',
      dataIndex: 'frecuencia_mensual',
      key: 'frecuencia',
      width: 120,
      align: 'center',
      render: (freq) => (
        <Tag color="purple" style={{ fontWeight: 600, fontSize: 13 }}>
          {freq} {freq === 1 ? 'vez/mes' : 'veces/mes'}
        </Tag>
      ),
    },
  ];

  // Columna subtotal (solo para admin y auditores)
  const subtotalColumn = puedeVerPrecios ? [
    {
      title: 'Subtotal',
      key: 'subtotal',
      width: 120,
      render: (_, record) => {
        const subtotal = (record.valor_unitario || 0) * (record.frecuencia_mensual || 0);
        return `$ ${subtotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`;
      },
    },
  ] : [];

  const columns = [
    ...baseColumns,
    ...precioColumns,
    ...restColumns,
    ...subtotalColumn,
    {
      title: 'Acciones',
      key: 'acciones',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Popconfirm
          title="¿Eliminar esta prestación?"
          onConfirm={() => handleEliminarPrestacion(record.key)}
          okText="Sí"
          cancelText="No"
        >
          <Button type="text" danger icon={<DeleteOutlined />} size="small">
            Eliminar
          </Button>
        </Popconfirm>
      ),
    },
  ];

  const calcularTotal = () => {
    return (value || []).reduce((total, item) => {
      return total + ((item.valor_unitario || 0) * (item.frecuencia_mensual || 0));
    }, 0);
  };

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <ShoppingCartOutlined style={{ fontSize: 20, marginRight: 8, color: '#1BA39C' }} />
          <span style={{ fontSize: 16, fontWeight: 500 }}>
            Prestaciones Solicitadas ({(value || []).length})
          </span>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModalVisible(true)}
          disabled={!prestadores || prestadores.length === 0}
        >
          Agregar Prestación
        </Button>
      </div>

      {(!prestadores || prestadores.length === 0) && (
        <div style={{ padding: 20, textAlign: 'center', background: '#fff3cd', borderRadius: 4, marginBottom: 16 }}>
          ⚠️ Primero agregue al menos un prestador {tipoPrestador} para poder solicitar prestaciones
        </div>
      )}

      <Table
        columns={columns}
        dataSource={value || []}
        pagination={false}
        scroll={{ x: 1000 }}
        summary={puedeVerPrecios ? () => (
          <Table.Summary fixed>
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={puedeVerPrecios ? 5 : 3} align="right">
                <strong>Total Mensual Estimado:</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={1}>
                <strong style={{ fontSize: 16, color: '#1BA39C' }}>
                  $ {calcularTotal().toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={2} />
            </Table.Summary.Row>
          </Table.Summary>
        ) : undefined}
        locale={{
          emptyText: 'No hay prestaciones agregadas',
        }}
      />

      <Modal
        title="Agregar Prestación al Carrito"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setSearchText('');
          setFilteredPrestaciones(prestaciones);
        }}
        footer={null}
        width={900}
        style={{ top: 20 }}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            frecuencia_mensual: 1,
          }}
          style={{ marginBottom: 20, background: '#f5f5f5', padding: '20px 20px 10px 20px', borderRadius: 6 }}
        >
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Mes de Inicio</span>}
              name="mes_inicio"
              rules={[{ required: true, message: 'Requerido' }]}
              style={{ flex: 1, marginBottom: 10 }}
            >
              <Select placeholder="Seleccione mes y año" size="large">
                {Array.from({ length: 12 }, (_, i) => {
                  const fecha = new Date();
                  fecha.setMonth(fecha.getMonth() + i);
                  const mes = fecha.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
                  const valor = fecha.toLocaleDateString('es-AR', { month: '2-digit', year: 'numeric' });
                  return (
                    <Option key={i} value={valor}>
                      {mes.charAt(0).toUpperCase() + mes.slice(1)}
                    </Option>
                  );
                })}
              </Select>
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Frecuencia</span>}
              name="frecuencia_mensual"
              rules={[{ required: true, message: 'Requerido' }]}
              style={{ width: 240, marginBottom: 10 }}
            >
              <InputNumber
                style={{ width: '100%' }}
                size="large"
                min={1}
                placeholder="Cantidad"
                addonAfter="veces/mes"
              />
            </Form.Item>
          </div>
        </Form>

        <div>
          <div style={{ marginBottom: 12, fontWeight: 600, fontSize: 15, color: '#262626' }}>
            <SearchOutlined style={{ marginRight: 6 }} /> Seleccione una Prestación
          </div>

          <Input
            prefix={<SearchOutlined />}
            placeholder="Busque por código o descripción..."
            size="large"
            value={searchText}
            onChange={(e) => handleSearchPrestacion(e.target.value)}
            style={{ marginBottom: 12 }}
            allowClear
          />

          <div style={{
            maxHeight: '450px',
            overflowY: 'auto',
            border: '1px solid #d9d9d9',
            borderRadius: '4px',
            background: 'white'
          }}>
            {filteredPrestaciones.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#999' }}>
                No se encontraron prestaciones
              </div>
            ) : (
              filteredPrestaciones.slice(0, 100).map((prest) => {
                const idPrestacion = prest.id_prestacion || prest.id;
                return (
                  <div
                    key={idPrestacion}
                    onClick={() => {
                      form.validateFields(['mes_inicio', 'frecuencia_mensual']).then((values) => {
                        const prestadorIndex = prestadores && prestadores.length > 0 ? prestadores[0].index : 0;

                        const nuevaPrestacion = {
                          key: `${tipoPrestador}-${Date.now()}`,
                          tipo_prestador: tipoPrestador,
                          prestador_index: prestadorIndex,
                          id_prestacion: prest.id_prestacion || prest.id,
                          codigo_prestacion: prest.codigo,
                          descripcion_prestacion: prest.descripcion,
                          valor_unitario: prest.valor,
                          mes_inicio: values.mes_inicio,
                          frecuencia_mensual: values.frecuencia_mensual,
                        };

                        const nuevoCarrito = [...(value || []), nuevaPrestacion];
                        onChange(nuevoCarrito);

                        message.success('✅ Prestación agregada');
                        form.resetFields();
                        setModalVisible(false);
                        setSearchText('');
                        setFilteredPrestaciones(prestaciones);
                      }).catch(() => {
                        message.warning('⚠️ Complete Mes de Inicio y Frecuencia primero');
                      });
                    }}
                    style={{
                      padding: '14px 16px',
                      borderBottom: '1px solid #f0f0f0',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      gap: 12,
                      alignItems: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#e6f7ff';
                      e.currentTarget.style.borderLeft = '3px solid #1890ff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'white';
                      e.currentTarget.style.borderLeft = 'none';
                    }}
                  >
                    <Tag
                      color="blue"
                      style={{
                        margin: 0,
                        fontFamily: 'monospace',
                        fontSize: 14,
                        fontWeight: 700,
                        minWidth: 90,
                        textAlign: 'center',
                        padding: '4px 8px'
                      }}
                    >
                      {prest.codigo}
                    </Tag>
                    <div style={{ flex: 1, fontSize: 14, lineHeight: 1.5 }}>
                      {prest.descripcion}
                    </div>
                    {puedeVerPrecios && (
                      <Tag color="green" style={{ margin: 0, fontSize: 14, fontWeight: 700, padding: '4px 10px' }}>
                        ${parseFloat(prest.valor).toLocaleString('es-AR')}
                      </Tag>
                    )}
                  </div>
                );
              })
            )}
            {filteredPrestaciones.length > 100 && (
              <div style={{ padding: 16, textAlign: 'center', color: '#999', fontSize: 13, background: '#fafafa' }}>
                ... y {filteredPrestaciones.length - 100} más. Refine su búsqueda para ver más resultados.
              </div>
            )}
          </div>

          <div style={{ marginTop: 12, fontSize: 13, color: '#8c8c8c', textAlign: 'center' }}>
            {filteredPrestaciones.length === prestaciones.length
              ? `📋 ${prestaciones.length} prestaciones disponibles - Haga click en una para agregar`
              : `🔍 ${filteredPrestaciones.length} de ${prestaciones.length} prestaciones - Haga click para agregar`}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CarritoPrestaciones;
