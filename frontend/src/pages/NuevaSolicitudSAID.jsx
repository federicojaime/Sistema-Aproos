// Sistema simplificado: El proveedor ES el prestador

import { useState, useEffect } from 'react';
import { Steps, Form, Button, Card, message, Select, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import {
  UserOutlined,
  TeamOutlined,
  IdcardOutlined,
  ShoppingCartOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

// Components
import BuscarPaciente from '../components/BuscarPaciente';
import Step1DatosAfiliado from '../components/solicitud-said/Step1DatosAfiliado';
import Step2DatosFamiliar from '../components/solicitud-said/Step2DatosFamiliar';
import Step3CUD from '../components/solicitud-said/Step3CUD';
import Step4PrestadoresDII from '../components/solicitud-said/Step4PrestadoresDII';
import Step5PrestadoresDIS from '../components/solicitud-said/Step5PrestadoresDIS';
import Step6PrestadoresTRD from '../components/solicitud-said/Step6PrestadoresTRD';
import Step7Resumen from '../components/solicitud-said/Step7Resumen';
import Step8Adjuntos from '../components/solicitud-said/Step8Adjuntos';

import api from '../config/api';
import useAuthStore from '../store/useAuthStore';

const { Step } = Steps;
const { Option } = Select;

const NuevaSolicitudSAID = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);

  // ESTADOS PROPIOS para guardar los datos (no depender del Form)
  const [datosAfiliado, setDatosAfiliado] = useState(null);
  const [datosFamiliar, setDatosFamiliar] = useState(null);
  const [datosCUD, setDatosCUD] = useState(null);

  // Estados para prestadores - ahora auto-completados desde el usuario
  const [prestadoresDII, setPrestadoresDII] = useState([]);
  const [prestadoresDIS, setPrestadoresDIS] = useState([]);
  const [prestadoresTRD, setPrestadoresTRD] = useState([]);

  // Estados para prestaciones (carritos)
  const [prestacionesDII, setPrestacionesDII] = useState([]);
  const [prestacionesDIS, setPrestacionesDIS] = useState([]);
  const [prestacionesTRD, setPrestacionesTRD] = useState([]);

  // Nuevo estado para seleccionar tipo de prestador
  const [tipoPrestadorSeleccionado, setTipoPrestadorSeleccionado] = useState(null);

  // Estados para adjuntos (Step 6)
  const [solicitudCreada, setSolicitudCreada] = useState(null);
  const [adjuntos, setAdjuntos] = useState([]);

  const steps = [
    { title: 'Buscar Paciente', icon: <UserOutlined /> },
    { title: 'Datos Afiliado', icon: <UserOutlined /> },
    { title: 'Familiar', icon: <TeamOutlined /> },
    { title: 'CUD', icon: <IdcardOutlined /> },
    { title: 'Prestaciones', icon: <ShoppingCartOutlined /> },
    { title: 'Resumen', icon: <CheckCircleOutlined /> },
    { title: 'Adjuntos', icon: <FileTextOutlined /> },
  ];

  // Auto-cargar datos del proveedor como prestador al iniciar
  useEffect(() => {
    console.log('🔍 Usuario completo:', user);
    console.log('🔍 Proveedor:', user?.proveedor);

    if (user?.proveedor) {
      const proveedor = user.proveedor;

      // Si tiene datos de prestador DII, auto-cargar
      if (proveedor.prestador_dii) {
        console.log('✅ Cargando prestador DII:', proveedor.prestador_dii);
        setPrestadoresDII([{
          ...proveedor.prestador_dii,
          index: 0,
          fecha_inicio_prestacion: null,
        }]);
      } else {
        console.log('❌ No hay prestador_dii en proveedor');
      }

      // Si tiene datos de prestador DIS, auto-cargar
      if (proveedor.prestador_dis) {
        console.log('✅ Cargando prestador DIS:', proveedor.prestador_dis);
        setPrestadoresDIS([{
          ...proveedor.prestador_dis,
          index: 0,
          fecha_inicio_prestacion: null,
        }]);
      } else {
        console.log('❌ No hay prestador_dis en proveedor');
      }

      // Si tiene datos de prestador TRD, auto-cargar
      if (proveedor.prestador_trd) {
        console.log('✅ Cargando prestador TRD:', proveedor.prestador_trd);
        setPrestadoresTRD([{
          ...proveedor.prestador_trd,
          index: 0,
          fecha_venc_rugepresa: null,
          fecha_inicio_prestacion: null,
          rutas: [],
        }]);
      } else {
        console.log('❌ No hay prestador_trd en proveedor');
      }
    } else {
      console.log('❌ Usuario no es proveedor o no tiene datos de proveedor');
    }
  }, [user]);

  const handlePacienteSeleccionado = (paciente) => {
    setPacienteSeleccionado(paciente);

    if (paciente) {
      const afiliadoData = {
        id_paciente: paciente.id,
        dni_afiliado: paciente.dni || '',
        numero_afiliado: paciente.numero_afiliado || '',
        apellido_afiliado: paciente.apellido || '',
        nombre_afiliado: paciente.nombre || '',
        fecha_nacimiento: paciente.fecha_nacimiento ? dayjs(paciente.fecha_nacimiento) : null,
        direccion_domicilio: paciente.direccion_completa || `${paciente.calle || ''} ${paciente.numero || ''}`.trim(),
        localidad: paciente.localidad || paciente.municipio || '',
        telefono_contacto_1: paciente.telefono || '',
        telefono_contacto_2: '',
        email: paciente.email || '',
      };

      // Guardar INMEDIATAMENTE en estado
      setDatosAfiliado(afiliadoData);
    }
  };

  // Setear valores cuando cambiamos al Step1
  useEffect(() => {
    if (currentStep === 1 && datosAfiliado) {
      form.setFieldsValue({ afiliado: datosAfiliado });
    }
  }, [currentStep, datosAfiliado, form]);

  const next = async () => {
    if (currentStep === 0) {
      if (!pacienteSeleccionado) {
        message.warning('Primero debe buscar y seleccionar un paciente');
        return;
      }
      setCurrentStep(currentStep + 1);
      return;
    }

    try {
      if (currentStep === 1) {
        await form.validateFields([
          ['afiliado', 'apellido_afiliado'],
          ['afiliado', 'nombre_afiliado'],
          ['afiliado', 'dni_afiliado'],
          ['afiliado', 'direccion_domicilio'],
          ['afiliado', 'localidad'],
          ['afiliado', 'telefono_contacto_1'],
        ]);
        const values = form.getFieldsValue();
        setDatosAfiliado(values.afiliado); // GUARDAR en estado
      } else if (currentStep === 2) {
        const values = form.getFieldsValue();
        setDatosFamiliar(values.familiar || {}); // GUARDAR en estado
      } else if (currentStep === 3) {
        await form.validateFields([['cud', 'cud_numero']]);
        const values = form.getFieldsValue();
        setDatosCUD(values.cud); // GUARDAR en estado
      }

      setCurrentStep(currentStep + 1);
    } catch (error) {
      message.error('Por favor complete los campos requeridos');
    }
  };

  const prev = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      const todasLasPrestaciones = [...prestacionesDII, ...prestacionesDIS, ...prestacionesTRD];
      if (todasLasPrestaciones.length === 0) {
        message.warning('Debe agregar al menos una prestación antes de enviar la solicitud');
        setLoading(false);
        return;
      }

      if (!datosAfiliado || !datosAfiliado.dni_afiliado) {
        message.error('Debe completar los datos del afiliado');
        setLoading(false);
        return;
      }

      if (!datosCUD || !datosCUD.cud_numero) {
        message.error('Debe completar los datos del CUD');
        setLoading(false);
        return;
      }

      // Preparar datos usando los ESTADOS guardados
      const solicitudData = {
        afiliado: {
          ...datosAfiliado,
          fecha_nacimiento: datosAfiliado?.fecha_nacimiento
            ? datosAfiliado.fecha_nacimiento.format('YYYY-MM-DD')
            : null,
          edad: pacienteSeleccionado?.edad || null,
        },
        familiar: datosFamiliar || {},
        cud: {
          ...datosCUD,
          cud_fecha_vencimiento: datosCUD?.cud_fecha_vencimiento
            ? datosCUD.cud_fecha_vencimiento.format('YYYY-MM-DD')
            : null,
        },
        prestadores_dii: prestadoresDII.map(p => ({
          ...p,
          fecha_inicio_prestacion: p.fecha_inicio_prestacion
            ? p.fecha_inicio_prestacion.format('YYYY-MM-DD')
            : null,
        })),
        prestadores_dis: prestadoresDIS.map(p => ({
          ...p,
          fecha_inicio_prestacion: p.fecha_inicio_prestacion
            ? p.fecha_inicio_prestacion.format('YYYY-MM-DD')
            : null,
        })),
        prestadores_trd: prestadoresTRD.map(p => ({
          ...p,
          fecha_venc_rugepresa: p.fecha_venc_rugepresa
            ? p.fecha_venc_rugepresa.format('YYYY-MM-DD')
            : null,
          fecha_inicio_prestacion: p.fecha_inicio_prestacion
            ? p.fecha_inicio_prestacion.format('YYYY-MM-DD')
            : null,
          rutas: p.rutas.map(r => ({
            ...r,
            dias_semana: r.dias_semana ? r.dias_semana.join(',') : null,
          })),
        })),
        prestaciones: todasLasPrestaciones,
      };

      const response = await api.post('/solicitudes-said', solicitudData);
      message.success(`Solicitud ${response.data.data.numero_solicitud} creada exitosamente`);

      // Guardar la solicitud creada y avanzar al paso de adjuntos
      setSolicitudCreada(response.data.data);
      setCurrentStep(6); // Ir al step de adjuntos
    } catch (error) {
      console.error('Error al crear solicitud:', error);
      message.error(error.response?.data?.message || 'Error al crear la solicitud');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <BuscarPaciente onPacienteSeleccionado={handlePacienteSeleccionado} />;
      case 1:
        return <Step1DatosAfiliado paciente={pacienteSeleccionado} />;
      case 2:
        return <Step2DatosFamiliar />;
      case 3:
        return <Step3CUD />;
      case 4:
        // Nuevo paso: Seleccionar tipo de prestador y cargar prestaciones
        return (
          <Card title="Seleccionar Tipo de Prestador y Agregar Prestaciones">
            <Divider>Seleccione el tipo de prestador para agregar prestaciones</Divider>
            <Select
              placeholder="Seleccione el tipo de prestador"
              style={{ width: '100%', marginBottom: 24 }}
              size="large"
              value={tipoPrestadorSeleccionado}
              onChange={setTipoPrestadorSeleccionado}
            >
              <Option value="DII">DII - Discapacidad Institucional Intensiva</Option>
              <Option value="DIS">DIS - Discapacidad Individual Simple</Option>
              <Option value="TRD">TRD - Transporte de Discapacitados</Option>
            </Select>

            {tipoPrestadorSeleccionado === 'DII' && (
              <Step4PrestadoresDII
                form={form}
                prestadoresDII={prestadoresDII}
                setPrestadoresDII={setPrestadoresDII}
                prestacionesDII={prestacionesDII}
                setPrestacionesDII={setPrestacionesDII}
              />
            )}

            {tipoPrestadorSeleccionado === 'DIS' && (
              <Step5PrestadoresDIS
                form={form}
                prestadoresDIS={prestadoresDIS}
                setPrestadoresDIS={setPrestadoresDIS}
                prestacionesDIS={prestacionesDIS}
                setPrestacionesDIS={setPrestacionesDIS}
              />
            )}

            {tipoPrestadorSeleccionado === 'TRD' && (
              <Step6PrestadoresTRD
                form={form}
                prestadoresTRD={prestadoresTRD}
                setPrestadoresTRD={setPrestadoresTRD}
                prestacionesTRD={prestacionesTRD}
                setPrestacionesTRD={setPrestacionesTRD}
              />
            )}
          </Card>
        );
      case 5:
        // Usar ESTADOS guardados en lugar del form
        const datosResumen = {
          afiliado: datosAfiliado,
          familiar: datosFamiliar,
          cud: datosCUD,
        };
        return (
          <Step7Resumen
            formData={datosResumen}
            prestadoresDII={prestadoresDII}
            prestadoresDIS={prestadoresDIS}
            prestadoresTRD={prestadoresTRD}
            todasLasPrestaciones={[...prestacionesDII, ...prestacionesDIS, ...prestacionesTRD]}
          />
        );
      case 6:
        // Step de adjuntos (después de crear la solicitud)
        if (!solicitudCreada) {
          return <div>Creando solicitud...</div>;
        }
        return (
          <Step8Adjuntos
            idSolicitud={solicitudCreada.id_solicitud}
            adjuntos={adjuntos}
            onAdjuntosChange={async () => {
              // Recargar adjuntos
              try {
                const response = await api.get(`/solicitudes-said/${solicitudCreada.id_solicitud}/adjuntos`);
                setAdjuntos(response.data.data);
              } catch (error) {
                console.error('Error al cargar adjuntos:', error);
              }
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card title="Nueva Solicitud de Preautorización SAID">
        <Steps current={currentStep} style={{ marginBottom: 32 }}>
          {steps.map((item) => (
            <Step key={item.title} title={item.title} icon={item.icon} />
          ))}
        </Steps>

        <Form form={form} layout="vertical" preserve={true}>
          <div style={{ minHeight: 400 }}>{renderStepContent()}</div>
        </Form>

        <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
          <Button
            style={{ visibility: (currentStep > 0 && currentStep !== 6) ? 'visible' : 'hidden' }}
            onClick={prev}
            size="large"
            disabled={currentStep === 6}
          >
            Anterior
          </Button>

          <div>
            {currentStep < steps.length - 2 && (
              <Button type="primary" onClick={next} size="large">
                Siguiente
              </Button>
            )}
            {currentStep === steps.length - 2 && (
              <Button type="primary" onClick={handleSubmit} loading={loading} size="large">
                Crear Solicitud y Continuar
              </Button>
            )}
            {currentStep === steps.length - 1 && (
              <Button
                type="primary"
                size="large"
                onClick={() => navigate('/solicitudes-said')}
              >
                Finalizar
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default NuevaSolicitudSAID;
