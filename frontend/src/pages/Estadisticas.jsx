import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Button,
  DatePicker,
  Select,
  Table,
  Statistic,
  Space,
  message,
  Spin,
  Tag,
  Result,
  Divider,
  Typography,
} from 'antd';
import {
  DownloadOutlined,
  FileExcelOutlined,
  DollarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
  PieChartOutlined,
  BarChartOutlined,
  LineChartOutlined,
} from '@ant-design/icons';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Text } = Typography;

const Estadisticas = () => {
  const navigate = useNavigate();
  const hasAnyRole = useAuthStore((state) => state.hasAnyRole);

  // Verificar permisos - SOLO ADMIN
  const tieneAcceso = hasAnyRole(['SUPER_ADMIN', 'ADMIN']);

  const [loading, setLoading] = useState(false);
  const [solicitudes, setSolicitudes] = useState([]);
  const [filtros, setFiltros] = useState({
    fechaInicio: dayjs().startOf('month'),
    fechaFin: dayjs().endOf('month'),
    estado: '',
  });
  const [estadisticas, setEstadisticas] = useState(null);
  const [estadisticasGlobales, setEstadisticasGlobales] = useState(null);

  useEffect(() => {
    cargarDatos();
    cargarEstadisticasGlobales();
  }, [filtros]);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      // Obtener solicitudes con filtros
      const params = {
        fechaInicio: filtros.fechaInicio?.format('YYYY-MM-DD'),
        fechaFin: filtros.fechaFin?.format('YYYY-MM-DD'),
        estado: filtros.estado || undefined,
        limit: 1000, // Traer todas para el período
      };

      const response = await api.get('/solicitudes-said', { params });
      setSolicitudes(response.data.data);

      // Calcular estadísticas
      calcularEstadisticas(response.data.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      message.error('Error al cargar datos de estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const cargarEstadisticasGlobales = async () => {
    try {
      const response = await api.get('/solicitudes-said/estadisticas');
      setEstadisticasGlobales(response.data.data);
    } catch (error) {
      console.error('Error al cargar estadísticas globales:', error);
    }
  };

  const calcularEstadisticas = (data) => {
    const stats = {
      total: data.length,
      aprobadas: data.filter(s => s.estado === 'APROBADA').length,
      rechazadas: data.filter(s => s.estado === 'RECHAZADA').length,
      pendientes: data.filter(s => s.estado === 'PENDIENTE').length,
      enRevision: data.filter(s => s.estado === 'EN_REVISION').length,
      observadas: data.filter(s => s.estado === 'OBSERVADA').length,
    };
    setEstadisticas(stats);
  };

  const exportarAExcel = async () => {
    try {
      message.loading({ content: 'Generando archivo Excel...', key: 'excel', duration: 0 });

      // Obtener detalles completos de las solicitudes
      const solicitudesDetalladas = await Promise.all(
        solicitudes.map(async (sol) => {
          try {
            const detalle = await api.get(`/solicitudes-said/${sol.id_solicitud}`);
            return detalle.data.data;
          } catch (error) {
            console.error(`Error al obtener detalles de ${sol.numero_solicitud}:`, error);
            return sol;
          }
        })
      );

      // Preparar datos para Excel - Hoja de Resumen
      const resumenData = solicitudesDetalladas.map((sol) => ({
        'N° Solicitud': sol.numero_solicitud,
        'Fecha': dayjs(sol.fecha_creacion).format('DD/MM/YYYY'),
        'Paciente': `${sol.apellido_afiliado}, ${sol.nombre_afiliado}`,
        'DNI': sol.dni_afiliado,
        'CUD': sol.cud_numero,
        'Obra Social': sol.obra_social_sigla || '',
        'Estado': sol.estado,
        'Auditor': sol.auditor_username || 'Sin asignar',
        'Cant. Prestaciones': sol.prestaciones?.length || 0,
      }));

      // Preparar datos para Excel - Hoja de Prestaciones Detalladas
      const prestacionesData = [];
      solicitudesDetalladas.forEach((sol) => {
        if (sol.prestaciones && sol.prestaciones.length > 0) {
          sol.prestaciones.forEach((prest) => {
            prestacionesData.push({
              'N° Solicitud': sol.numero_solicitud,
              'Paciente': `${sol.apellido_afiliado}, ${sol.nombre_afiliado}`,
              'Tipo Prestador': prest.tipo_prestador,
              'Código': prest.codigo_prestacion,
              'Descripción': prest.descripcion_prestacion || prest.nomenclador_descripcion,
              'Frecuencia Solicitada': prest.frecuencia_mensual,
              'Cantidad Autorizada': prest.cantidad_autorizada || '',
              'Valor Unitario': prest.valor_unitario ? `$${parseFloat(prest.valor_unitario).toFixed(2)}` : '',
              'Total': prest.valor_unitario && prest.cantidad_autorizada
                ? `$${(parseFloat(prest.valor_unitario) * parseInt(prest.cantidad_autorizada)).toFixed(2)}`
                : prest.valor_unitario && prest.frecuencia_mensual
                ? `$${(parseFloat(prest.valor_unitario) * parseInt(prest.frecuencia_mensual)).toFixed(2)}`
                : '',
              'Estado': prest.estado_autorizacion || 'PENDIENTE',
              'Código Autorizado': prest.codigo_autorizado || '',
              'Observaciones': prest.observaciones || '',
            });
          });
        }
      });

      // Preparar datos para Excel - Hoja de Preliquidación
      const preliquidacionData = [];
      solicitudesDetalladas
        .filter(sol => sol.estado === 'APROBADA')
        .forEach((sol) => {
          if (sol.prestaciones && sol.prestaciones.length > 0) {
            sol.prestaciones
              .filter(prest => prest.estado_autorizacion === 'APROBADA')
              .forEach((prest) => {
                const cantidad = prest.cantidad_autorizada || prest.frecuencia_mensual || 0;
                const valorUnitario = prest.valor_unitario || 0;
                const total = parseFloat(valorUnitario) * parseInt(cantidad);

                preliquidacionData.push({
                  'N° Solicitud': sol.numero_solicitud,
                  'Fecha Aprobación': sol.fecha_resolucion ? dayjs(sol.fecha_resolucion).format('DD/MM/YYYY') : '',
                  'Paciente': `${sol.apellido_afiliado}, ${sol.nombre_afiliado}`,
                  'DNI': sol.dni_afiliado,
                  'Obra Social': sol.obra_social_sigla || '',
                  'Tipo Prestador': prest.tipo_prestador,
                  'Código': prest.codigo_prestacion,
                  'Descripción': prest.descripcion_prestacion || prest.nomenclador_descripcion,
                  'Cantidad': cantidad,
                  'Valor Unitario': `$${parseFloat(valorUnitario).toFixed(2)}`,
                  'Total': `$${total.toFixed(2)}`,
                });
              });
          }
        });

      // Crear libro de Excel
      const wb = XLSX.utils.book_new();

      // Hoja 1: Resumen de Solicitudes
      const ws1 = XLSX.utils.json_to_sheet(resumenData);
      XLSX.utils.book_append_sheet(wb, ws1, 'Solicitudes');

      // Hoja 2: Prestaciones Detalladas
      const ws2 = XLSX.utils.json_to_sheet(prestacionesData);
      XLSX.utils.book_append_sheet(wb, ws2, 'Prestaciones');

      // Hoja 3: Preliquidación (solo aprobadas)
      const ws3 = XLSX.utils.json_to_sheet(preliquidacionData);
      XLSX.utils.book_append_sheet(wb, ws3, 'Preliquidación');

      // Hoja 4: Estadísticas
      const statsData = [
        { Concepto: 'Total de Solicitudes', Valor: estadisticas.total },
        { Concepto: 'Aprobadas', Valor: estadisticas.aprobadas },
        { Concepto: 'Rechazadas', Valor: estadisticas.rechazadas },
        { Concepto: 'Pendientes', Valor: estadisticas.pendientes },
        { Concepto: 'En Revisión', Valor: estadisticas.enRevision },
        { Concepto: 'Observadas', Valor: estadisticas.observadas },
        { Concepto: '', Valor: '' },
        { Concepto: 'Período', Valor: `${filtros.fechaInicio?.format('DD/MM/YYYY')} - ${filtros.fechaFin?.format('DD/MM/YYYY')}` },
        { Concepto: 'Total Prestaciones', Valor: prestacionesData.length },
        { Concepto: 'Total Preliquidación', Valor: preliquidacionData.length },
      ];
      const ws4 = XLSX.utils.json_to_sheet(statsData);
      XLSX.utils.book_append_sheet(wb, ws4, 'Estadísticas');

      // Generar archivo
      const fileName = `Estadisticas_SAID_${filtros.fechaInicio?.format('YYYY-MM')}_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`;
      XLSX.writeFile(wb, fileName);

      message.success({ content: 'Archivo Excel generado exitosamente', key: 'excel' });
    } catch (error) {
      console.error('Error al exportar a Excel:', error);
      message.error({ content: 'Error al generar archivo Excel', key: 'excel' });
    }
  };

  const columns = [
    {
      title: 'N° Solicitud',
      dataIndex: 'numero_solicitud',
      key: 'numero_solicitud',
      width: 150,
      render: (text) => <strong style={{ color: '#1BA39C' }}>{text}</strong>,
    },
    {
      title: 'Fecha',
      dataIndex: 'fecha_creacion',
      key: 'fecha_creacion',
      width: 110,
      render: (fecha) => dayjs(fecha).format('DD/MM/YYYY'),
      responsive: ['sm'],
    },
    {
      title: 'Paciente',
      key: 'paciente',
      width: 200,
      render: (_, record) => `${record.apellido_afiliado}, ${record.nombre_afiliado}`,
      responsive: ['md'],
    },
    {
      title: 'DNI',
      dataIndex: 'dni_afiliado',
      key: 'dni_afiliado',
      width: 100,
      responsive: ['lg'],
    },
    {
      title: 'Obra Social',
      dataIndex: 'obra_social_sigla',
      key: 'obra_social_sigla',
      width: 120,
      responsive: ['lg'],
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      width: 120,
      render: (estado) => {
        const colors = {
          PENDIENTE: 'orange',
          EN_REVISION: 'blue',
          APROBADA: 'green',
          RECHAZADA: 'red',
          OBSERVADA: 'purple',
        };
        const labels = {
          PENDIENTE: 'Pendiente',
          EN_REVISION: 'En Revisión',
          APROBADA: 'Aprobada',
          RECHAZADA: 'Rechazada',
          OBSERVADA: 'Observada',
        };
        return <Tag color={colors[estado]}>{labels[estado]}</Tag>;
      },
    },
    {
      title: 'Prestaciones',
      dataIndex: 'cantidad_prestaciones',
      key: 'cantidad_prestaciones',
      width: 120,
      align: 'center',
      render: (count) => <Tag color="blue">{count || 0}</Tag>,
      responsive: ['md'],
    },
  ];

  // Si no tiene acceso, mostrar mensaje de acceso denegado
  if (!tieneAcceso) {
    return (
      <div style={{ padding: 24 }}>
        <Result
          status="403"
          icon={<StopOutlined />}
          title="Acceso Denegado"
          subTitle="No tienes permisos para acceder a esta página. Solo administradores pueden ver las estadísticas."
          extra={
            <Button type="primary" onClick={() => navigate('/dashboard')}>
              Volver al Dashboard
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div style={{ padding: '16px' }}>
      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 20, color: '#1BA39C', marginBottom: 8 }}>
          <FileExcelOutlined /> Estadísticas y Preliquidación
        </h1>
        <p style={{ color: '#666', fontSize: 13 }}>
          Reporte de solicitudes SAID con exportación a Excel
        </p>
      </div>

      {/* Filtros */}
      <Card style={{ marginBottom: 16 }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Período</label>
            <RangePicker
              value={[filtros.fechaInicio, filtros.fechaFin]}
              onChange={(dates) => {
                setFiltros({
                  ...filtros,
                  fechaInicio: dates ? dates[0] : null,
                  fechaFin: dates ? dates[1] : null,
                });
              }}
              format="DD/MM/YYYY"
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>Estado</label>
            <Select
              value={filtros.estado || undefined}
              onChange={(value) => setFiltros({ ...filtros, estado: value })}
              style={{ width: '100%' }}
              placeholder="Todos los estados"
              allowClear
            >
              <Option value="PENDIENTE">Pendiente</Option>
              <Option value="EN_REVISION">En Revisión</Option>
              <Option value="APROBADA">Aprobada</Option>
              <Option value="RECHAZADA">Rechazada</Option>
              <Option value="OBSERVADA">Observada</Option>
            </Select>
          </div>

          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={exportarAExcel}
            size="large"
            disabled={solicitudes.length === 0}
            style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
            block
          >
            Exportar a Excel
          </Button>
        </Space>
      </Card>

      {/* Estadísticas */}
      {estadisticas && (
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={12} sm={8} md={4}>
            <Card style={{ height: '100%' }}>
              <Statistic
                title="Total"
                value={estadisticas.total}
                prefix={<FileExcelOutlined />}
                valueStyle={{ color: '#1BA39C', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card style={{ height: '100%' }}>
              <Statistic
                title="Aprobadas"
                value={estadisticas.aprobadas}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card style={{ height: '100%' }}>
              <Statistic
                title="Rechazadas"
                value={estadisticas.rechazadas}
                prefix={<CloseCircleOutlined />}
                valueStyle={{ color: '#ff4d4f', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card style={{ height: '100%' }}>
              <Statistic
                title="Pendientes"
                value={estadisticas.pendientes}
                valueStyle={{ color: '#fa8c16', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card style={{ height: '100%' }}>
              <Statistic
                title="En Revisión"
                value={estadisticas.enRevision}
                valueStyle={{ color: '#1890ff', fontSize: '20px' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Card style={{ height: '100%' }}>
              <Statistic
                title="Observadas"
                value={estadisticas.observadas}
                valueStyle={{ color: '#722ed1', fontSize: '20px' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Indicadores Financieros y Rankings */}
      {estadisticasGlobales && (
        <>
          <Divider orientation="left" style={{ fontSize: '18px', fontWeight: 600, color: '#1BA39C', marginTop: 32 }}>
            <DollarOutlined /> Indicadores Financieros
          </Divider>

          {/* Total Gastado */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={24}>
              <Card
                style={{
                  background: 'linear-gradient(135deg, #1BA39C 0%, #158F89 100%)',
                  borderRadius: '12px',
                }}
              >
                <Statistic
                  title={<span style={{ color: '#fff', fontSize: '16px' }}>Total Gastado (Solicitudes Aprobadas)</span>}
                  value={estadisticasGlobales.total_gastado || 0}
                  precision={2}
                  prefix={<DollarOutlined style={{ color: '#fff' }} />}
                  valueStyle={{ color: '#fff', fontSize: '48px', fontWeight: 'bold' }}
                />
              </Card>
            </Col>
          </Row>

          {/* Top Prestaciones y Top Proveedores */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} lg={12}>
              <Card
                title={
                  <span style={{ color: '#1BA39C', fontWeight: 600, fontSize: '16px' }}>
                    Top 5 Prestaciones Más Solicitadas
                  </span>
                }
                bordered={false}
                style={{ height: '100%' }}
              >
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                  {estadisticasGlobales.top_prestaciones && estadisticasGlobales.top_prestaciones.length > 0 ? (
                    estadisticasGlobales.top_prestaciones.map((prestacion, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          padding: '16px',
                          background: index === 0 ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' : '#f9fafb',
                          borderRadius: '10px',
                          border: index === 0 ? '2px solid #1BA39C' : '1px solid #e5e7eb',
                          boxShadow: index === 0 ? '0 4px 12px rgba(27, 163, 156, 0.15)' : 'none',
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            {index === 0 && (
                              <span style={{ fontSize: '20px' }}>🏆</span>
                            )}
                            <Text strong style={{ color: '#1BA39C', fontSize: '15px' }}>
                              {prestacion.codigo}
                            </Text>
                          </div>
                          <div style={{ marginBottom: '8px' }}>
                            <Text type="secondary" style={{ fontSize: 13 }}>
                              {prestacion.descripcion}
                            </Text>
                          </div>
                          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            <Tag color="blue">{prestacion.cantidad_solicitudes} solicitudes</Tag>
                            <Tag color="cyan">{prestacion.total_unidades} unidades</Tag>
                            <Tag color="green">
                              ${parseFloat(prestacion.monto_total || 0).toLocaleString('es-AR', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </Tag>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <Text type="secondary">No hay datos disponibles</Text>
                  )}
                </Space>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card
                title={
                  <span style={{ color: '#1BA39C', fontWeight: 600, fontSize: '16px' }}>
                    Top 5 Proveedores Más Activos
                  </span>
                }
                bordered={false}
                style={{ height: '100%' }}
              >
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                  {estadisticasGlobales.top_proveedores && estadisticasGlobales.top_proveedores.length > 0 ? (
                    estadisticasGlobales.top_proveedores.map((proveedor, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '16px',
                          background: index === 0 ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' : '#f9fafb',
                          borderRadius: '10px',
                          border: index === 0 ? '2px solid #1BA39C' : '1px solid #e5e7eb',
                          boxShadow: index === 0 ? '0 4px 12px rgba(27, 163, 156, 0.15)' : 'none',
                        }}
                      >
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {index === 0 && (
                            <span style={{ fontSize: '20px' }}>🏆</span>
                          )}
                          <Text strong style={{ fontSize: '15px' }}>
                            {proveedor.prestador_nombre}
                          </Text>
                        </div>
                        <Tag color="green" style={{ fontSize: '13px', padding: '4px 12px' }}>
                          {proveedor.cantidad_solicitudes} solicitudes
                        </Tag>
                      </div>
                    ))
                  ) : (
                    <Text type="secondary">No hay datos disponibles</Text>
                  )}
                </Space>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* Gráficos Visuales */}
      {estadisticas && estadisticas.total > 0 && (
        <>
          <Divider orientation="left" style={{ fontSize: '18px', fontWeight: 600, color: '#1BA39C', marginTop: 32 }}>
            <PieChartOutlined /> Análisis Visual
          </Divider>

          <Row gutter={16} style={{ marginBottom: 24 }}>
            {/* Gráfico de Torta - Distribución por Estados */}
            <Col xs={24} lg={12}>
              <Card
                title={
                  <span style={{ color: '#1BA39C', fontWeight: 600 }}>
                    <PieChartOutlined /> Distribución por Estados
                  </span>
                }
              >
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Aprobadas', value: estadisticas.aprobadas, color: '#52c41a' },
                        { name: 'Rechazadas', value: estadisticas.rechazadas, color: '#ff4d4f' },
                        { name: 'Pendientes', value: estadisticas.pendientes, color: '#fa8c16' },
                        { name: 'En Revisión', value: estadisticas.enRevision, color: '#1890ff' },
                        { name: 'Observadas', value: estadisticas.observadas, color: '#722ed1' },
                      ].filter(item => item.value > 0)}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[
                        { name: 'Aprobadas', value: estadisticas.aprobadas, color: '#52c41a' },
                        { name: 'Rechazadas', value: estadisticas.rechazadas, color: '#ff4d4f' },
                        { name: 'Pendientes', value: estadisticas.pendientes, color: '#fa8c16' },
                        { name: 'En Revisión', value: estadisticas.enRevision, color: '#1890ff' },
                        { name: 'Observadas', value: estadisticas.observadas, color: '#722ed1' },
                      ].filter(item => item.value > 0).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            {/* Gráfico de Barras - Comparativa */}
            <Col xs={24} lg={12}>
              <Card
                title={
                  <span style={{ color: '#1BA39C', fontWeight: 600 }}>
                    <BarChartOutlined /> Comparativa de Estados
                  </span>
                }
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      { estado: 'Aprobadas', cantidad: estadisticas.aprobadas },
                      { estado: 'Rechazadas', cantidad: estadisticas.rechazadas },
                      { estado: 'Pendientes', cantidad: estadisticas.pendientes },
                      { estado: 'En Revisión', cantidad: estadisticas.enRevision },
                      { estado: 'Observadas', cantidad: estadisticas.observadas },
                    ]}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="estado" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="cantidad"
                      fill="#1BA39C"
                      name="Cantidad de Solicitudes"
                      radius={[8, 8, 0, 0]}
                    >
                      {[
                        { estado: 'Aprobadas', cantidad: estadisticas.aprobadas, color: '#52c41a' },
                        { estado: 'Rechazadas', cantidad: estadisticas.rechazadas, color: '#ff4d4f' },
                        { estado: 'Pendientes', cantidad: estadisticas.pendientes, color: '#fa8c16' },
                        { estado: 'En Revisión', cantidad: estadisticas.enRevision, color: '#1890ff' },
                        { estado: 'Observadas', cantidad: estadisticas.observadas, color: '#722ed1' },
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* Indicadores de Rendimiento */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={24}>
              <Card
                title={
                  <span style={{ color: '#1BA39C', fontWeight: 600 }}>
                    <LineChartOutlined /> Indicadores de Rendimiento
                  </span>
                }
              >
                <Row gutter={[16, 16]}>
                  <Col xs={24} md={8}>
                    <Card style={{ background: '#f6ffed', borderColor: '#b7eb8f', height: '100%' }}>
                      <Statistic
                        title="Tasa de Aprobación"
                        value={estadisticas.total > 0 ? ((estadisticas.aprobadas / estadisticas.total) * 100).toFixed(1) : 0}
                        suffix="%"
                        valueStyle={{ color: '#52c41a', fontSize: '28px', fontWeight: 'bold' }}
                        prefix={<CheckCircleOutlined />}
                      />
                      <p style={{ marginTop: 8, color: '#52c41a', fontSize: '12px' }}>
                        {estadisticas.aprobadas} de {estadisticas.total} solicitudes aprobadas
                      </p>
                    </Card>
                  </Col>
                  <Col xs={24} md={8}>
                    <Card style={{ background: '#fff1f0', borderColor: '#ffccc7', height: '100%' }}>
                      <Statistic
                        title="Tasa de Rechazo"
                        value={estadisticas.total > 0 ? ((estadisticas.rechazadas / estadisticas.total) * 100).toFixed(1) : 0}
                        suffix="%"
                        valueStyle={{ color: '#ff4d4f', fontSize: '28px', fontWeight: 'bold' }}
                        prefix={<CloseCircleOutlined />}
                      />
                      <p style={{ marginTop: 8, color: '#ff4d4f', fontSize: '12px' }}>
                        {estadisticas.rechazadas} de {estadisticas.total} solicitudes rechazadas
                      </p>
                    </Card>
                  </Col>
                  <Col xs={24} md={8}>
                    <Card style={{ background: '#e6f7ff', borderColor: '#91d5ff', height: '100%' }}>
                      <Statistic
                        title="Solicitudes en Proceso"
                        value={estadisticas.pendientes + estadisticas.enRevision + estadisticas.observadas}
                        valueStyle={{ color: '#1890ff', fontSize: '28px', fontWeight: 'bold' }}
                      />
                      <p style={{ marginTop: 8, color: '#1890ff', fontSize: '12px' }}>
                        {estadisticas.pendientes} pendientes, {estadisticas.enRevision} en revisión, {estadisticas.observadas} observadas
                      </p>
                    </Card>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </>
      )}

      <Divider orientation="left" style={{ fontSize: '18px', fontWeight: 600, color: '#1BA39C' }}>
        <FileExcelOutlined /> Detalle de Solicitudes
      </Divider>

      {/* Tabla de solicitudes */}
      <Card>
        <Table
          columns={columns}
          dataSource={solicitudes}
          rowKey="id_solicitud"
          loading={loading}
          scroll={{ x: 'max-content' }}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total) => `Total: ${total} solicitudes`,
            size: 'small',
          }}
        />
      </Card>
    </div>
  );
};

export default Estadisticas;
