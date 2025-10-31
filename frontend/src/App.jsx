import { Routes, Route, Navigate } from 'react-router-dom';
import { App as AntApp, ConfigProvider } from 'antd';
import esES from 'antd/locale/es_ES';
import PrivateRoute from './components/PrivateRoute';
import PublicRoute from './components/PublicRoute';
import ScrollToTop from './components/ScrollToTop';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Empadronamiento from './pages/Empadronamiento';
import EmpadronamientoDetalle from './pages/EmpadronamientoDetalle';
import EmpadronamientoNuevo from './pages/EmpadronamientoNuevo';
import Proveedores from './pages/Proveedores';
import Auditores from './pages/Auditores';
import Nomenclador from './pages/Nomenclador';
import SolicitudesSAID from './pages/SolicitudesSAID';
import DetalleSolicitudSAID from './pages/DetalleSolicitudSAID';
import NuevaSolicitudSAID from './pages/NuevaSolicitudSAID';
import Estadisticas from './pages/Estadisticas';
import HistorialPaciente from './pages/HistorialPaciente';
import MisPrestaciones from './pages/MisPrestaciones';
import ValidarToken from './pages/ValidarToken';
import GenerarTokenPublico from './pages/GenerarTokenPublico';
import MiPerfil from './pages/MiPerfil';
import Configuracion from './pages/Configuracion';
import Notificaciones from './pages/Notificaciones';
import NotFound from './pages/NotFound';

// Layouts
import MainLayout from './layouts/MainLayout';

// Tema personalizado con colores institucionales de APROOS
const theme = {
  token: {
    // Colores primarios - Verde turquesa de APROOS
    colorPrimary: '#1BA39C',
    colorInfo: '#1BA39C',
    colorSuccess: '#52C41A',
    colorWarning: '#FAAD14',
    colorError: '#FF4D4F',

    // Colores de fondo médico
    colorBgBase: '#FFFFFF',
    colorBgLayout: '#F5F8FA',

    // Bordes suaves
    borderRadius: 8,

    // Tipografía profesional
    fontSize: 14,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  components: {
    Layout: {
      headerBg: '#FFFFFF',
      siderBg: '#1BA39C',
      bodyBg: '#F5F8FA',
    },
    Menu: {
      darkItemBg: '#1BA39C',
      darkItemSelectedBg: '#158F89',
      darkItemHoverBg: '#158F89',
    },
    Button: {
      primaryColor: '#FFFFFF',
      colorPrimaryHover: '#158F89',
    },
  },
};

function App() {
  return (
    <ConfigProvider theme={theme} locale={esES}>
      <AntApp>
        <ScrollToTop />
        <Routes>
        {/* Rutas públicas */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Ruta pública para generar tokens (sin autenticación) */}
        <Route path="/generar-token" element={<GenerarTokenPublico />} />

        {/* Rutas privadas */}
        <Route element={<PrivateRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Empadronamiento */}
            <Route path="/empadronamiento" element={<Empadronamiento />} />
            <Route path="/empadronamiento/nuevo" element={<EmpadronamientoNuevo />} />
            <Route path="/empadronamiento/:id" element={<EmpadronamientoDetalle />} />

            {/* Gestión de Usuarios */}
            <Route path="/proveedores" element={<Proveedores />} />
            <Route path="/auditores" element={<Auditores />} />

            {/* Nomenclador */}
            <Route path="/nomenclador" element={<Nomenclador />} />

            {/* Solicitudes SAID */}
            <Route path="/solicitudes-said" element={<SolicitudesSAID />} />
            <Route path="/solicitudes-said/nueva" element={<NuevaSolicitudSAID />} />
            <Route path="/solicitudes-said/:id" element={<DetalleSolicitudSAID />} />

            {/* Estadísticas */}
            <Route path="/estadisticas" element={<Estadisticas />} />

            {/* Historial del Paciente */}
            <Route path="/historial" element={<HistorialPaciente />} />

            {/* Prestaciones y Tokens */}
            <Route path="/mis-prestaciones" element={<MisPrestaciones />} />
            <Route path="/validar-token" element={<ValidarToken />} />

            {/* Configuración de Usuario */}
            <Route path="/perfil" element={<MiPerfil />} />
            <Route path="/configuracion" element={<Configuracion />} />
            <Route path="/notificaciones" element={<Notificaciones />} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </AntApp>
    </ConfigProvider>
  );
}

export default App;
