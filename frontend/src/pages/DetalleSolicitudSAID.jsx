import { useState, useEffect } from 'react';
import {
  Card,
  Descriptions,
  Tag,
  Button,
  Space,
  Divider,
  Table,
  Row,
  Col,
  Timeline,
  Modal,
  Form,
  Input,
  Select,
  message,
  Spin,
  Alert,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  UserAddOutlined,
  FileTextOutlined,
  TeamOutlined,
  CarOutlined,
  HomeOutlined,
  DownloadOutlined,
  PaperClipOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { TextArea } = Input;
const { Option } = Select;

const DetalleSolicitudSAID = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [solicitud, setSolicitud] = useState(null);
  const [auditores, setAuditores] = useState([]);
  const [procesando, setProcesando] = useState(false);
  const [adjuntos, setAdjuntos] = useState([]);
  const [loadingAdjuntos, setLoadingAdjuntos] = useState(false);

  // Modales
  const [modalAsignar, setModalAsignar] = useState(false);
  const [modalAprobar, setModalAprobar] = useState(false);
  const [modalRechazar, setModalRechazar] = useState(false);
  const [modalObservar, setModalObservar] = useState(false);

  // Modales para prestaciones individuales
  const [modalPrestacion, setModalPrestacion] = useState(false);
  const [prestacionSeleccionada, setPrestacionSeleccionada] = useState(null);
  const [accionPrestacion, setAccionPrestacion] = useState(null); // 'aprobar' o 'rechazar'

  const [formAsignar] = Form.useForm();
  const [formAprobar] = Form.useForm();
  const [formRechazar] = Form.useForm();
  const [formObservar] = Form.useForm();
  const [formPrestacion] = Form.useForm();

  const user = useAuthStore((state) => state.user);
  const hasPermission = useAuthStore((state) => state.hasPermission);

  useEffect(() => {
    cargarSolicitud();
    cargarAdjuntos();
    if (hasPermission('USUARIO_READ')) {
      cargarAuditores();
    }
  }, [id]);

  const cargarSolicitud = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/solicitudes-said/${id}`);
      setSolicitud(response.data.data);
    } catch (error) {
      console.error('Error al cargar solicitud:', error);
      message.error('Error al cargar la solicitud');
      navigate('/solicitudes-said');
    } finally {
      setLoading(false);
    }
  };

  const cargarAuditores = async () => {
    try {
      const response = await api.get('/usuarios/auditores');
      setAuditores(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar auditores:', error);
    }
  };

  const cargarAdjuntos = async () => {
    setLoadingAdjuntos(true);
    try {
      const response = await api.get(`/solicitudes-said/${id}/adjuntos`);
      setAdjuntos(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar adjuntos:', error);
    } finally {
      setLoadingAdjuntos(false);
    }
  };

  const descargarAdjunto = async (idAdjunto, nombreOriginal) => {
    try {
      const response = await api.get(`/solicitudes-adjuntos/${idAdjunto}/download`, {
        responseType: 'blob',
      });

      // Crear un link temporal para descargar el archivo
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', nombreOriginal);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      message.success('Archivo descargado exitosamente');
    } catch (error) {
      console.error('Error al descargar archivo:', error);
      message.error('Error al descargar el archivo');
    }
  };

  // Asignar auditor
  const handleAsignarAuditor = async (values) => {
    setProcesando(true);
    try {
      await api.post(`/solicitudes-said/${id}/asignar-auditor`, {
        id_auditor: values.id_auditor,
      });
      message.success('Auditor asignado exitosamente');
      setModalAsignar(false);
      formAsignar.resetFields();
      cargarSolicitud();
    } catch (error) {
      console.error('Error al asignar auditor:', error);
      message.error(error.response?.data?.message || 'Error al asignar auditor');
    } finally {
      setProcesando(false);
    }
  };

  // Aprobar solicitud
  const handleAprobar = async (values) => {
    setProcesando(true);
    try {
      await api.post(`/solicitudes-said/${id}/aprobar`, {
        observaciones: values.observaciones,
      });
      message.success('Solicitud aprobada exitosamente');
      setModalAprobar(false);
      formAprobar.resetFields();
      cargarSolicitud();
    } catch (error) {
      console.error('Error al aprobar solicitud:', error);
      message.error(error.response?.data?.message || 'Error al aprobar la solicitud');
    } finally {
      setProcesando(false);
    }
  };

  // Rechazar solicitud
  const handleRechazar = async (values) => {
    setProcesando(true);
    try {
      await api.post(`/solicitudes-said/${id}/rechazar`, {
        motivo: values.motivo,
      });
      message.success('Solicitud rechazada');
      setModalRechazar(false);
      formRechazar.resetFields();
      cargarSolicitud();
    } catch (error) {
      console.error('Error al rechazar solicitud:', error);
      message.error(error.response?.data?.message || 'Error al rechazar la solicitud');
    } finally {
      setProcesando(false);
    }
  };

  // Observar solicitud
  const handleObservar = async (values) => {
    setProcesando(true);
    try {
      await api.post(`/solicitudes-said/${id}/observar`, {
        observaciones: values.observaciones,
      });
      message.success('Solicitud marcada como observada');
      setModalObservar(false);
      formObservar.resetFields();
      cargarSolicitud();
    } catch (error) {
      console.error('Error al observar solicitud:', error);
      message.error(error.response?.data?.message || 'Error al observar la solicitud');
    } finally {
      setProcesando(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!solicitud) {
    return (
      <div style={{ padding: 24 }}>
        <Alert message="Solicitud no encontrada" type="error" />
      </div>
    );
  }

  const estadoConfig = {
    PENDIENTE: { color: 'orange', text: 'Pendiente' },
    EN_REVISION: { color: 'blue', text: 'En Revisión' },
    APROBADA: { color: 'green', text: 'Aprobada' },
    RECHAZADA: { color: 'red', text: 'Rechazada' },
    OBSERVADA: { color: 'purple', text: 'Observada' },
  };

  // El admin puede aprobar/rechazar desde cualquier estado (excepto ya aprobada/rechazada)
  const puedeAprobar = hasPermission('SAID_APROBAR') &&
    (solicitud.estado === 'PENDIENTE' || solicitud.estado === 'EN_REVISION' || solicitud.estado === 'OBSERVADA');

  // Puede asignar auditor si está pendiente (opcional para admin)
  const puedeAsignar = hasPermission('USUARIO_READ') &&
    (solicitud.estado === 'PENDIENTE' || solicitud.estado === 'OBSERVADA');

  const handleAccionPrestacion = (prestacion, accion) => {
    setPrestacionSeleccionada(prestacion);
    setAccionPrestacion(accion);
    setModalPrestacion(true);

    // Pre-cargar datos de la prestación
    formPrestacion.setFieldsValue({
      cantidad_autorizada: prestacion.frecuencia_mensual,
      codigo_autorizado: prestacion.codigo_prestacion,
    });
  };

  const handleGuardarPrestacion = async (values) => {
    setProcesando(true);
    try {
      const payload = {
        solo_prestaciones: true, // Indicar que solo estamos actualizando prestaciones, no la solicitud completa
        prestaciones_aprobadas: [{
          id_solicitud_prestacion: prestacionSeleccionada.id_solicitud_prestacion,
          estado_autorizacion: accionPrestacion === 'aprobar' ? 'APROBADA' : 'RECHAZADA',
          codigo_autorizado: values.codigo_autorizado || null,
          cantidad_autorizada: values.cantidad_autorizada || null,
          observaciones: values.observaciones || null,
        }]
      };

      await api.post(`/solicitudes-said/${id}/aprobar`, payload);

      message.success(`Prestación ${accionPrestacion === 'aprobar' ? 'aprobada' : 'rechazada'} exitosamente`);
      setModalPrestacion(false);
      formPrestacion.resetFields();
      setPrestacionSeleccionada(null);
      cargarSolicitud();
    } catch (error) {
      console.error('Error al actualizar prestación:', error);
      message.error(error.response?.data?.message || 'Error al actualizar la prestación');
    } finally {
      setProcesando(false);
    }
  };

  // Columnas para tabla de prestaciones
  const columnasPrestaciones = [
    ...(puedeAprobar ? [{
      title: 'Acciones',
      key: 'acciones',
      width: 130,
      fixed: 'left',
      render: (_, record) => (
        <div>
          {(!record.estado_autorizacion || record.estado_autorizacion === 'PENDIENTE') && (
            <Space direction="vertical" size={4} style={{ width: '100%' }}>
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                style={{
                  backgroundColor: '#52c41a',
                  borderColor: '#52c41a',
                  width: '100%',
                  fontWeight: 600,
                  height: '32px'
                }}
                onClick={() => handleAccionPrestacion(record, 'aprobar')}
              >
                Aprobar
              </Button>
              <Button
                danger
                size="small"
                icon={<CloseCircleOutlined />}
                onClick={() => handleAccionPrestacion(record, 'rechazar')}
                style={{ width: '100%', fontWeight: 600, height: '32px' }}
              >
                Rechazar
              </Button>
            </Space>
          )}
          {record.estado_autorizacion === 'APROBADA' && (
            <Tag color="green" style={{ width: '100%', textAlign: 'center', padding: '6px 8px', fontSize: '13px', fontWeight: 600 }}>
              <CheckCircleOutlined /> Aprobada
            </Tag>
          )}
          {record.estado_autorizacion === 'RECHAZADA' && (
            <Tag color="red" style={{ width: '100%', textAlign: 'center', padding: '6px 8px', fontSize: '13px', fontWeight: 600 }}>
              <CloseCircleOutlined /> Rechazada
            </Tag>
          )}
        </div>
      ),
    }] : []),
    {
      title: 'Código',
      dataIndex: 'codigo_prestacion',
      key: 'codigo_prestacion',
      width: 100,
      ellipsis: true,
    },
    {
      title: 'Descripción',
      dataIndex: 'descripcion_prestacion',
      key: 'descripcion_prestacion',
      ellipsis: true,
    },
    {
      title: 'Estado',
      dataIndex: 'estado_autorizacion',
      key: 'estado_autorizacion',
      width: 110,
      render: (estado) => {
        if (!estado || estado === 'PENDIENTE') return <Tag color="orange">Pendiente</Tag>;
        if (estado === 'APROBADA') return <Tag color="green">Aprobada</Tag>;
        if (estado === 'RECHAZADA') return <Tag color="red">Rechazada</Tag>;
        return <Tag>{estado}</Tag>;
      },
    },
    {
      title: 'Frecuencia',
      dataIndex: 'frecuencia_mensual',
      key: 'frecuencia_mensual',
      width: 100,
      align: 'center',
      responsive: ['md'],
    },
    {
      title: 'Valor Ur.',
      dataIndex: 'valor_unitario',
      key: 'valor_unitario',
      width: 120,
      align: 'right',
      responsive: ['lg'],
      render: (valor) => valor ? (
        <span style={{ fontWeight: 600, color: '#1890ff' }}>
          ${parseFloat(valor).toFixed(2)}
        </span>
      ) : '-',
    },
    {
      title: 'Subtotal',
      key: 'subtotal',
      width: 140,
      align: 'right',
      responsive: ['lg'],
      render: (_, record) => {
        const subtotal = (parseFloat(record.valor_unitario) || 0) * (parseInt(record.frecuencia_mensual) || 0);
        return (
          <span style={{
            fontWeight: 700,
            fontSize: '15px',
            color: '#1BA39C',
            backgroundColor: '#f0f5ff',
            padding: '4px 12px',
            borderRadius: 4,
            display: 'inline-block'
          }}>
            ${subtotal.toFixed(2)}
          </span>
        );
      },
    },
    {
      title: 'Tipo',
      dataIndex: 'tipo_prestador',
      key: 'tipo_prestador',
      width: 80,
      responsive: ['lg'],
      render: (tipo) => <Tag color="blue">{tipo}</Tag>,
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/solicitudes-said')}>
            Volver
          </Button>
        </Space>
        <h1 style={{ marginTop: 16, fontSize: 24, color: '#1BA39C' }}>
          Solicitud SAID - {solicitud.numero_solicitud}
        </h1>
      </div>

      {/* Mensaje informativo para admin */}
      {puedeAprobar && solicitud.estado === 'PENDIENTE' && (
        <Alert
          message="Auditoría Directa Disponible"
          description="Como administrador, puede aprobar, rechazar u observar esta solicitud directamente sin necesidad de asignarla a un auditor."
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          closable
        />
      )}

      {/* Estado y Acciones */}
      <Card style={{ marginBottom: 16 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Space size="large">
              <div>
                <span style={{ color: '#666' }}>Estado: </span>
                <Tag color={estadoConfig[solicitud.estado]?.color} style={{ fontSize: 14, padding: '4px 12px' }}>
                  {estadoConfig[solicitud.estado]?.text}
                </Tag>
              </div>
              {solicitud.auditor_username && (
                <div>
                  <span style={{ color: '#666' }}>Auditor: </span>
                  <strong>{solicitud.auditor_username}</strong>
                </div>
              )}
            </Space>
          </Col>
          <Col>
            <Space wrap>
              {puedeAsignar && (
                <Button
                  icon={<UserAddOutlined />}
                  onClick={() => setModalAsignar(true)}
                >
                  Asignar a Auditor
                </Button>
              )}
              {puedeAprobar && (
                <>
                  <Button
                    type="primary"
                    icon={<CheckCircleOutlined />}
                    style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                    onClick={() => setModalAprobar(true)}
                    size="large"
                  >
                    Aprobar Solicitud
                  </Button>
                  <Button
                    type="default"
                    icon={<ExclamationCircleOutlined />}
                    onClick={() => setModalObservar(true)}
                    size="large"
                    style={{ borderColor: '#fa8c16', color: '#fa8c16' }}
                  >
                    Marcar Observaciones
                  </Button>
                  <Button
                    danger
                    icon={<CloseCircleOutlined />}
                    onClick={() => setModalRechazar(true)}
                    size="large"
                  >
                    Rechazar Solicitud
                  </Button>
                </>
              )}
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Prestaciones Solicitadas - Ancho completo */}
      {puedeAprobar && solicitud.prestaciones?.some(p => !p.estado_autorizacion || p.estado_autorizacion === 'PENDIENTE') && (
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <Button
            type="primary"
            size="large"
            icon={<CheckCircleOutlined />}
            style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
            onClick={() => {
              const pendientes = solicitud.prestaciones.filter(p => !p.estado_autorizacion || p.estado_autorizacion === 'PENDIENTE');
              Modal.confirm({
                title: '¿Aprobar todas las prestaciones pendientes?',
                content: `Se aprobarán ${pendientes.length} prestaciones`,
                okText: 'Sí, aprobar todas',
                cancelText: 'Cancelar',
                onOk: async () => {
                  for (const prestacion of pendientes) {
                    await handleAccionPrestacion(prestacion, 'aprobar');
                  }
                }
              });
            }}
          >
            Aprobar Todas
          </Button>
          <Button
            danger
            size="large"
            icon={<CloseCircleOutlined />}
            onClick={() => {
              const pendientes = solicitud.prestaciones.filter(p => !p.estado_autorizacion || p.estado_autorizacion === 'PENDIENTE');
              Modal.confirm({
                title: '¿Rechazar todas las prestaciones pendientes?',
                content: `Se rechazarán ${pendientes.length} prestaciones`,
                okText: 'Sí, rechazar todas',
                okType: 'danger',
                cancelText: 'Cancelar',
                onOk: async () => {
                  for (const prestacion of pendientes) {
                    await handleAccionPrestacion(prestacion, 'rechazar');
                  }
                }
              });
            }}
          >
            Rechazar Todas
          </Button>
        </div>
      )}

      <Card title="Prestaciones Solicitadas" style={{ marginBottom: 16 }}>
        <Table
          columns={columnasPrestaciones}
          dataSource={solicitud.prestaciones}
          rowKey="id_solicitud_prestacion"
          pagination={false}
          scroll={{ x: 'max-content' }}
          size="small"
        />

        {/* Total */}
        {solicitud.prestaciones && solicitud.prestaciones.length > 0 && (
          <div style={{
            marginTop: 16,
            padding: '16px 20px',
            backgroundColor: '#f0f5ff',
            borderRadius: 8,
            border: '2px solid #1BA39C',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#333' }}>
              Total General:
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#1BA39C' }}>
              ${solicitud.prestaciones.reduce((total, p) => {
                const subtotal = (parseFloat(p.valor_unitario) || 0) * (parseInt(p.frecuencia_mensual) || 0);
                return total + subtotal;
              }, 0).toFixed(2)}
            </div>
          </div>
        )}
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          {/* Datos del Afiliado */}
          <Card title="Datos del Afiliado Beneficiario" style={{ marginBottom: 16 }}>
            <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small">
              <Descriptions.Item label="Apellido y Nombre" span={2}>
                <strong>{solicitud.apellido_afiliado}, {solicitud.nombre_afiliado}</strong>
              </Descriptions.Item>
              <Descriptions.Item label="DNI">{solicitud.dni_afiliado}</Descriptions.Item>
              <Descriptions.Item label="N° Afiliado">{solicitud.numero_afiliado || '-'}</Descriptions.Item>
              <Descriptions.Item label="Fecha Nacimiento">
                {solicitud.fecha_nacimiento ? dayjs(solicitud.fecha_nacimiento).format('DD/MM/YYYY') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Edad">{solicitud.edad || '-'}</Descriptions.Item>
              <Descriptions.Item label="Dirección">{solicitud.direccion_domicilio}</Descriptions.Item>
              <Descriptions.Item label="Localidad">{solicitud.localidad}</Descriptions.Item>
              <Descriptions.Item label="Teléfono 1">{solicitud.telefono_contacto_1 || '-'}</Descriptions.Item>
              <Descriptions.Item label="Teléfono 2">{solicitud.telefono_contacto_2 || '-'}</Descriptions.Item>
              <Descriptions.Item label="Email" span={2}>{solicitud.email || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Datos del Familiar Responsable */}
          {(solicitud.familiar_apellido || solicitud.familiar_nombre) && (
            <Card title="Familiar Responsable" style={{ marginBottom: 16 }}>
              <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small">
                <Descriptions.Item label="Apellido y Nombre" span={2}>
                  {solicitud.familiar_apellido}, {solicitud.familiar_nombre}
                </Descriptions.Item>
                <Descriptions.Item label="Vínculo">{solicitud.familiar_vinculo || '-'}</Descriptions.Item>
                <Descriptions.Item label="Teléfono 1">{solicitud.familiar_telefono_1 || '-'}</Descriptions.Item>
                <Descriptions.Item label="Dirección" span={2}>{solicitud.familiar_direccion || '-'}</Descriptions.Item>
                <Descriptions.Item label="Localidad">{solicitud.familiar_localidad || '-'}</Descriptions.Item>
                <Descriptions.Item label="Email">{solicitud.familiar_email || '-'}</Descriptions.Item>
              </Descriptions>
            </Card>
          )}

          {/* CUD */}
          <Card title="Certificado Único de Discapacidad (CUD)" style={{ marginBottom: 16 }}>
            <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small">
              <Descriptions.Item label="Número CUD">{solicitud.cud_numero}</Descriptions.Item>
              <Descriptions.Item label="Fecha Vencimiento">
                {solicitud.cud_fecha_vencimiento ? dayjs(solicitud.cud_fecha_vencimiento).format('DD/MM/YYYY') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Plazo Validez" span={2}>{solicitud.cud_plazo_validez || '-'}</Descriptions.Item>
              <Descriptions.Item label="Orientación Prestacional" span={2}>
                {solicitud.orientacion_prestacional || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Prestadores DII */}
          {solicitud.prestadores_dii && solicitud.prestadores_dii.length > 0 && (
            <Card title={<><HomeOutlined /> Prestadores Institucionales (DII)</>} style={{ marginBottom: 16 }}>
              {solicitud.prestadores_dii.map((prest, idx) => (
                <Card key={idx} type="inner" style={{ marginBottom: 8 }}>
                  <Descriptions column={{ xs: 1, sm: 2 }} size="small" bordered>
                    <Descriptions.Item label="Razón Social" span={2}>{prest.razon_social}</Descriptions.Item>
                    <Descriptions.Item label="CUIT">{prest.cuit}</Descriptions.Item>
                    <Descriptions.Item label="Teléfono">{prest.telefono || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Dirección">{prest.direccion || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Localidad">{prest.localidad || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              ))}
            </Card>
          )}

          {/* Prestadores DIS */}
          {solicitud.prestadores_dis && solicitud.prestadores_dis.length > 0 && (
            <Card title={<><TeamOutlined /> Prestadores de Servicio (DIS)</>} style={{ marginBottom: 16 }}>
              {solicitud.prestadores_dis.map((prest, idx) => (
                <Card key={idx} type="inner" style={{ marginBottom: 8 }}>
                  <Descriptions column={{ xs: 1, sm: 2 }} size="small" bordered>
                    <Descriptions.Item label="Razón Social" span={2}>{prest.razon_social}</Descriptions.Item>
                    <Descriptions.Item label="CUIT">{prest.cuit}</Descriptions.Item>
                    <Descriptions.Item label="Teléfono">{prest.telefono_1 || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Dirección">{prest.direccion_atencion || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Localidad">{prest.localidad || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              ))}
            </Card>
          )}

          {/* Prestadores TRD */}
          {solicitud.prestadores_trd && solicitud.prestadores_trd.length > 0 && (
            <Card title={<><CarOutlined /> Prestadores de Transporte (TRD)</>} style={{ marginBottom: 16 }}>
              {solicitud.prestadores_trd.map((prest, idx) => (
                <Card key={idx} type="inner" style={{ marginBottom: 8 }}>
                  <Descriptions column={{ xs: 1, sm: 2 }} size="small" bordered>
                    <Descriptions.Item label="Razón Social" span={2}>{prest.razon_social}</Descriptions.Item>
                    <Descriptions.Item label="CUIT">{prest.cuit}</Descriptions.Item>
                    <Descriptions.Item label="Teléfono">{prest.telefono_1 || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Cantidad Vehículos">{prest.cantidad_vehiculos || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Venc. RUGEPRESA">
                      {prest.fecha_venc_rugepresa ? dayjs(prest.fecha_venc_rugepresa).format('DD/MM/YYYY') : '-'}
                    </Descriptions.Item>
                  </Descriptions>
                  {prest.rutas && prest.rutas.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <strong>Rutas:</strong>
                      {prest.rutas.map((ruta, ridx) => (
                        <div key={ridx} style={{ marginLeft: 16, marginTop: 8 }}>
                          <div>Desde: {ruta.domicilio_afiliado}</div>
                          <div>Hasta: {ruta.domicilio_prestacion} ({ruta.nombre_institucion})</div>
                          <div>Días: {ruta.dias_semana} | KM: {ruta.cantidad_km}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </Card>
          )}
        </Col>

        <Col xs={24} lg={8}>
          {/* Información de la Solicitud */}
          <Card title="Información de la Solicitud" style={{ marginBottom: 16 }}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Obra Social">{solicitud.obra_social_sigla}</Descriptions.Item>
              <Descriptions.Item label="Creado por">{solicitud.creado_por_username}</Descriptions.Item>
              <Descriptions.Item label="Fecha Creación">
                {dayjs(solicitud.fecha_creacion).format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>
              {solicitud.fecha_resolucion && (
                <Descriptions.Item label="Fecha Resolución">
                  {dayjs(solicitud.fecha_resolucion).format('DD/MM/YYYY HH:mm')}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          {/* Archivos Adjuntos */}
          <Card
            title={<><PaperClipOutlined /> Archivos Adjuntos</>}
            style={{ marginBottom: 16 }}
            loading={loadingAdjuntos}
          >
            {adjuntos.length === 0 ? (
              <p style={{ color: '#999', textAlign: 'center', margin: '20px 0' }}>
                No hay archivos adjuntos
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {adjuntos.map((adjunto) => {
                  const tipoDocumentoLabels = {
                    'CUD': 'CUD',
                    'INDICACION_MEDICA': 'Indicación Médica',
                    'FORMULARIO_FIM': 'Formulario FIM',
                    'HISTORIA_CLINICA': 'Historia Clínica',
                    'OTRO': 'Otro'
                  };

                  const tipoDocumentoColors = {
                    'CUD': 'blue',
                    'INDICACION_MEDICA': 'green',
                    'FORMULARIO_FIM': 'orange',
                    'HISTORIA_CLINICA': 'purple',
                    'OTRO': 'default'
                  };

                  return (
                    <Card
                      key={adjunto.id_adjunto}
                      size="small"
                      style={{ backgroundColor: '#fafafa' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '8px' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ marginBottom: 4 }}>
                            <Tag color={tipoDocumentoColors[adjunto.tipo_documento]}>
                              {tipoDocumentoLabels[adjunto.tipo_documento]}
                            </Tag>
                          </div>
                          <div
                            style={{
                              fontWeight: 500,
                              marginBottom: 4,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                            title={adjunto.nombre_original}
                          >
                            {adjunto.nombre_original}
                          </div>
                          <div style={{ fontSize: 12, color: '#666' }}>
                            {(adjunto.tamanio / 1024).toFixed(2)} KB
                          </div>
                          <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>
                            {dayjs(adjunto.fecha_subida).format('DD/MM/YYYY HH:mm')}
                          </div>
                        </div>
                        <Button
                          type="primary"
                          icon={<DownloadOutlined />}
                          size="small"
                          onClick={() => descargarAdjunto(adjunto.id_adjunto, adjunto.nombre_original)}
                        >
                          Descargar
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Observaciones */}
          {solicitud.observaciones_auditor && (
            <Card title="Observaciones del Auditor" style={{ marginBottom: 16 }}>
              <p>{solicitud.observaciones_auditor}</p>
            </Card>
          )}

          {solicitud.motivo_rechazo && (
            <Card title="Motivo de Rechazo" style={{ marginBottom: 16 }}>
              <Alert message={solicitud.motivo_rechazo} type="error" />
            </Card>
          )}

          {/* Historial */}
          {solicitud.historial && solicitud.historial.length > 0 && (
            <Card title="Historial de Cambios">
              <Timeline
                items={solicitud.historial.map((h) => ({
                  color: estadoConfig[h.estado_nuevo]?.color,
                  children: (
                    <div>
                      <div><strong>{estadoConfig[h.estado_nuevo]?.text}</strong></div>
                      <div style={{ fontSize: 12, color: '#666' }}>
                        {dayjs(h.fecha_cambio).format('DD/MM/YYYY HH:mm')}
                      </div>
                      <div style={{ fontSize: 12 }}>Por: {h.usuario_username}</div>
                      {h.observaciones && <div style={{ fontSize: 12, marginTop: 4 }}>{h.observaciones}</div>}
                    </div>
                  ),
                }))}
              />
            </Card>
          )}
        </Col>
      </Row>

      {/* Modal Asignar Auditor */}
      <Modal
        title="Asignar Auditor"
        open={modalAsignar}
        onCancel={() => setModalAsignar(false)}
        onOk={() => formAsignar.submit()}
        confirmLoading={procesando}
      >
        <Form form={formAsignar} onFinish={handleAsignarAuditor} layout="vertical">
          <Form.Item
            label="Seleccionar Auditor"
            name="id_auditor"
            rules={[{ required: true, message: 'Debe seleccionar un auditor' }]}
          >
            <Select placeholder="Seleccione un auditor">
              {auditores.map((aud) => (
                <Option key={aud.id_usuario} value={aud.id_usuario}>
                  {aud.username} - {aud.nombre} {aud.apellido}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Aprobar */}
      <Modal
        title="Aprobar Solicitud"
        open={modalAprobar}
        onCancel={() => setModalAprobar(false)}
        onOk={() => formAprobar.submit()}
        confirmLoading={procesando}
        okText="Aprobar"
        okButtonProps={{ style: { backgroundColor: '#52c41a' } }}
      >
        <Form form={formAprobar} onFinish={handleAprobar} layout="vertical">
          <Alert
            message="¿Está seguro de aprobar esta solicitud?"
            description="Esta acción cambiará el estado a APROBADA."
            type="success"
            showIcon
            style={{ marginBottom: 16 }}
          />
          <Form.Item label="Observaciones (opcional)" name="observaciones">
            <TextArea rows={4} placeholder="Agregue observaciones si lo desea" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Rechazar */}
      <Modal
        title="Rechazar Solicitud"
        open={modalRechazar}
        onCancel={() => setModalRechazar(false)}
        onOk={() => formRechazar.submit()}
        confirmLoading={procesando}
        okText="Rechazar"
        okButtonProps={{ danger: true }}
      >
        <Form form={formRechazar} onFinish={handleRechazar} layout="vertical">
          <Alert
            message="¿Está seguro de rechazar esta solicitud?"
            description="Esta acción cambiará el estado a RECHAZADA."
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
          />
          <Form.Item
            label="Motivo de Rechazo"
            name="motivo"
            rules={[{ required: true, message: 'Debe indicar el motivo del rechazo' }]}
          >
            <TextArea rows={4} placeholder="Explique el motivo del rechazo" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Observar */}
      <Modal
        title="Observar Solicitud"
        open={modalObservar}
        onCancel={() => setModalObservar(false)}
        onOk={() => formObservar.submit()}
        confirmLoading={procesando}
        okText="Marcar como Observada"
      >
        <Form form={formObservar} onFinish={handleObservar} layout="vertical">
          <Alert
            message="Marcar solicitud como Observada"
            description="La solicitud quedará pendiente de correcciones."
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
          <Form.Item
            label="Observaciones"
            name="observaciones"
            rules={[{ required: true, message: 'Debe indicar las observaciones' }]}
          >
            <TextArea rows={4} placeholder="Indique qué debe corregirse" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Aprobar/Rechazar Prestación Individual */}
      <Modal
        title={accionPrestacion === 'aprobar' ? 'Aprobar Prestación' : 'Rechazar Prestación'}
        open={modalPrestacion}
        onCancel={() => {
          setModalPrestacion(false);
          formPrestacion.resetFields();
          setPrestacionSeleccionada(null);
        }}
        onOk={() => formPrestacion.submit()}
        confirmLoading={procesando}
        okText={accionPrestacion === 'aprobar' ? 'Aprobar' : 'Rechazar'}
        okButtonProps={{
          danger: accionPrestacion === 'rechazar',
          style: accionPrestacion === 'aprobar' ? { backgroundColor: '#52c41a', borderColor: '#52c41a' } : undefined
        }}
        width={600}
      >
        {prestacionSeleccionada && (
          <Form form={formPrestacion} onFinish={handleGuardarPrestacion} layout="vertical">
            <Alert
              message={`${accionPrestacion === 'aprobar' ? 'Aprobar' : 'Rechazar'} prestación individual`}
              description={
                <div>
                  <div><strong>Código:</strong> {prestacionSeleccionada.codigo_prestacion}</div>
                  <div><strong>Descripción:</strong> {prestacionSeleccionada.descripcion_prestacion}</div>
                  <div><strong>Frecuencia solicitada:</strong> {prestacionSeleccionada.frecuencia_mensual}</div>
                </div>
              }
              type={accionPrestacion === 'aprobar' ? 'success' : 'error'}
              showIcon
              style={{ marginBottom: 16 }}
            />

            {accionPrestacion === 'aprobar' && (
              <>
                <Form.Item
                  label="Código Autorizado"
                  name="codigo_autorizado"
                  rules={[{ required: true, message: 'Ingrese el código autorizado' }]}
                >
                  <Input placeholder="Código de autorización" />
                </Form.Item>

                <Form.Item
                  label="Cantidad Autorizada"
                  name="cantidad_autorizada"
                  rules={[{ required: true, message: 'Ingrese la cantidad autorizada' }]}
                >
                  <Input type="number" placeholder="Cantidad autorizada" />
                </Form.Item>
              </>
            )}

            <Form.Item
              label="Observaciones"
              name="observaciones"
            >
              <TextArea
                rows={3}
                placeholder={accionPrestacion === 'aprobar' ? 'Observaciones (opcional)' : 'Motivo del rechazo (opcional)'}
              />
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default DetalleSolicitudSAID;
