import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Layout,
  Menu,
  Avatar,
  Dropdown,
  Typography,
  Badge,
  Space,
  Button,
} from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  FileTextOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  BellOutlined,
  TeamOutlined,
  AuditOutlined,
  DollarOutlined,
  FormOutlined,
  FileSearchOutlined,
  BarChartOutlined,
  HistoryOutlined,
  QrcodeOutlined,
  ScanOutlined,
} from '@ant-design/icons';
import useAuthStore from '../store/useAuthStore';
import api from '../config/api';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(window.innerWidth < 768);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [notificationCount, setNotificationCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const hasAnyRole = useAuthStore((state) => state.hasAnyRole);

  // Detectar cambios de tamaño de pantalla
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setCollapsed(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cargar contador de notificaciones
  useEffect(() => {
    fetchNotificationCount();
    // Actualizar cada 30 segundos
    const interval = setInterval(fetchNotificationCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotificationCount = async () => {
    try {
      const response = await api.get('/notificaciones/contador');
      setNotificationCount(response.data.data.count);
    } catch (error) {
      console.error('Error al cargar contador de notificaciones:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Menú del usuario (dropdown)
  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Mi Perfil',
      onClick: () => navigate('/perfil'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Configuración',
      onClick: () => navigate('/configuracion'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Cerrar Sesión',
      danger: true,
      onClick: handleLogout,
    },
  ];

  // Menú lateral (sidebar)
  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
      onClick: () => navigate('/dashboard'),
    },
    {
      key: '/empadronamiento',
      icon: <FileTextOutlined />,
      label: 'Empadronamiento',
      onClick: () => navigate('/empadronamiento'),
    },
  ];

  // Agregar menú de gestión de usuarios si tiene permisos
  if (hasPermission('USUARIO_READ')) {
    menuItems.push({
      key: 'gestion',
      icon: <TeamOutlined />,
      label: 'Gestión de Usuarios',
      children: [
        {
          key: '/proveedores',
          icon: <UserOutlined />,
          label: 'Proveedores',
          onClick: () => navigate('/proveedores'),
        },
        {
          key: '/auditores',
          icon: <AuditOutlined />,
          label: 'Auditores',
          onClick: () => navigate('/auditores'),
        },
      ],
    });
  }

  // Agregar menú de nomenclador si tiene permisos
  if (hasPermission('nomenclador.view')) {
    menuItems.push({
      key: '/nomenclador',
      icon: <DollarOutlined />,
      label: 'Nomenclador SAID',
      onClick: () => navigate('/nomenclador'),
    });
  }

  // Agregar menú de solicitudes SAID si tiene permisos
  if (hasPermission('SAID_VER') || hasPermission('SAID_CREAR')) {
    menuItems.push({
      key: 'solicitudes-said',
      icon: <FileSearchOutlined />,
      label: 'Solicitudes SAID',
      children: [
        ...(hasPermission('SAID_VER') ? [{
          key: '/solicitudes-said',
          icon: <FileTextOutlined />,
          label: 'Mis Solicitudes',
          onClick: () => navigate('/solicitudes-said'),
        }] : []),
        ...(hasPermission('SAID_CREAR') && hasAnyRole(['PROVEEDOR']) ? [{
          key: '/solicitudes-said/nueva',
          icon: <FormOutlined />,
          label: 'Nueva Solicitud',
          onClick: () => navigate('/solicitudes-said/nueva'),
        }] : []),
      ],
    });
  }

  // Agregar menú de estadísticas - SOLO PARA ADMIN
  if (hasAnyRole(['SUPER_ADMIN', 'ADMIN'])) {
    menuItems.push({
      key: '/estadisticas',
      icon: <BarChartOutlined />,
      label: 'Estadísticas',
      onClick: () => navigate('/estadisticas'),
    });
  }

  // Agregar menú de historial del paciente
  if (hasPermission('SAID_VER') || hasPermission('USUARIO_READ')) {
    menuItems.push({
      key: '/historial',
      icon: <HistoryOutlined />,
      label: 'Historial Paciente',
      onClick: () => navigate('/historial'),
    });
  }

  // Agregar menú de Mis Prestaciones (para pacientes/afiliados - NO para roles administrativos)
  // Solo visible para PROVEEDOR o usuarios sin roles administrativos
  if (!hasAnyRole(['ADMIN', 'SUPER_ADMIN', 'AUDITOR'])) {
    menuItems.push({
      key: '/mis-prestaciones',
      icon: <QrcodeOutlined />,
      label: 'Mis Prestaciones',
      onClick: () => navigate('/mis-prestaciones'),
    });
  }

  // Agregar menú de Validar Token (SOLO PARA PROVEEDORES)
  if (hasAnyRole(['PROVEEDOR'])) {
    menuItems.push({
      key: '/validar-token',
      icon: <ScanOutlined />,
      label: 'Validar Token',
      onClick: () => navigate('/validar-token'),
    });
  }

  return (
    <Layout className="min-h-screen" style={{ background: '#f0f2f5' }}>
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        collapsedWidth={isMobile ? 0 : 80}
        width={260}
        breakpoint="md"
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          background: 'linear-gradient(180deg, #1BA39C 0%, #148F89 100%)',
          boxShadow: '4px 0 24px rgba(27, 163, 156, 0.15)',
          zIndex: isMobile ? 1001 : 100,
          transform: isMobile && collapsed ? 'translateX(-100%)' : 'translateX(0)',
          transition: 'all 0.3s ease',
        }}
      >
        {/* Logo APROOS */}
        <div
          className="flex items-center justify-center"
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderBottom: '3px solid #1BA39C',
            height: '70px',
            padding: collapsed ? '8px' : '16px',
          }}
        >
          {collapsed && !isMobile ? (
            <img
              src="/logo.png"
              alt="APROOS"
              style={{
                height: '40px',
                width: '40px',
                objectFit: 'contain',
                transition: 'all 0.3s ease'
              }}
            />
          ) : (
            <img
              src="/logo.png"
              alt="APROOS"
              style={{
                height: '50px',
                maxWidth: '200px',
                objectFit: 'contain',
                transition: 'all 0.3s ease'
              }}
            />
          )}
        </div>

        {/* Menú */}
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{
            background: 'transparent',
            border: 'none',
            marginTop: '16px',
            paddingLeft: '8px',
            paddingRight: '8px',
          }}
          className="custom-menu"
        />

        {/* Footer del sidebar */}
        {!collapsed && (
          <div
            className="absolute bottom-0 left-0 right-0 px-4 py-3"
            style={{
              background: 'rgba(0, 0, 0, 0.2)',
              borderTop: '1px solid rgba(255, 255, 255, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Text style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.7)', fontWeight: 500 }}>
              APROOS v1.0.0
            </Text>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Text style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.6)' }}>
                Powered by
              </Text>
              <img
                src="/logoaltaluna.png"
                alt="Alta Luna"
                style={{
                  height: '22px',
                  objectFit: 'contain',
                  opacity: 0.8,
                  transition: 'all 0.3s ease',
                  filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3))'
                }}
                onMouseOver={(e) => {
                  e.target.style.opacity = '1';
                  e.target.style.transform = 'scale(1.05)';
                }}
                onMouseOut={(e) => {
                  e.target.style.opacity = '0.8';
                  e.target.style.transform = 'scale(1)';
                }}
              />
            </div>
          </div>
        )}
      </Sider>

      {/* Overlay para móvil */}
      {isMobile && !collapsed && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
          }}
          onClick={() => setCollapsed(true)}
        />
      )}

      {/* Main Layout */}
      <Layout style={{ marginLeft: isMobile ? 0 : (collapsed ? 80 : 260), transition: 'all 0.3s ease' }}>
        {/* Header */}
        <Header
          className="flex items-center justify-between"
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 999,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            height: '70px',
            padding: isMobile ? '0 16px' : '0 32px',
            borderBottom: '2px solid #1BA39C'
          }}
        >
          {/* Left side - Toggle y bienvenida */}
          <Space size={isMobile ? "small" : "large"} align="center">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: '20px',
                width: 44,
                height: 44,
                color: '#1BA39C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            />
            {!isMobile && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <Text style={{ fontSize: '18px', fontWeight: 700, color: '#1BA39C', lineHeight: '1.2' }}>
                  Sistema APROOS
                </Text>
                <Text style={{ fontSize: '13px', color: '#8c8c8c', lineHeight: '1.2' }}>
                  Gestión de Empadronamiento y Auditoría
                </Text>
              </div>
            )}
            {isMobile && (
              <Text style={{ fontSize: '16px', fontWeight: 700, color: '#1BA39C' }}>
                APROOS
              </Text>
            )}
          </Space>

          {/* Right side */}
          <Space size="middle" align="center">
            {/* Notificaciones */}
            <Badge count={notificationCount} size="default" style={{ backgroundColor: '#1BA39C' }}>
              <Button
                type="text"
                icon={<BellOutlined />}
                onClick={() => {
                  navigate('/notificaciones');
                  setTimeout(fetchNotificationCount, 500);
                }}
                style={{
                  fontSize: '22px',
                  width: 44,
                  height: 44,
                  color: '#595959',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '10px'
                }}
                className="hover:bg-gray-100"
              />
            </Badge>

            {/* Usuario */}
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <div
                className="flex items-center cursor-pointer rounded-xl transition-all hover:shadow-md"
                style={{
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                  border: '2px solid #e8e8e8',
                  padding: isMobile ? '6px' : '8px 12px',
                  minWidth: isMobile ? 'auto' : '200px',
                  gap: isMobile ? '0' : '12px'
                }}
              >
                <Avatar
                  size={isMobile ? 36 : 42}
                  icon={<UserOutlined />}
                  style={{
                    background: 'linear-gradient(135deg, #1BA39C 0%, #148F89 100%)',
                    boxShadow: '0 3px 10px rgba(27, 163, 156, 0.4)',
                    border: '2px solid #ffffff'
                  }}
                />
                {!isMobile && (
                  <>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#262626', lineHeight: '1.3' }}>
                        {user?.nombre} {user?.apellido}
                      </div>
                      <div style={{ fontSize: '12px', color: '#1BA39C', fontWeight: 600, lineHeight: '1.3' }}>
                        {user?.roles?.[0] || 'Usuario'}
                      </div>
                    </div>
                    <SettingOutlined style={{ fontSize: '16px', color: '#8c8c8c' }} />
                  </>
                )}
              </div>
            </Dropdown>
          </Space>
        </Header>

        {/* Content */}
        <Content style={{ padding: '32px 24px', background: '#f0f2f5', minHeight: 'calc(100vh - 72px - 64px)' }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <Outlet />
          </div>
        </Content>

        {/* Footer */}
        <div
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
            borderTop: '2px solid #1BA39C',
            padding: isMobile ? '16px 12px' : '24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: isMobile ? '8px' : '12px'
          }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? '8px' : '16px',
            flexWrap: 'wrap',
            justifyContent: 'center',
            flexDirection: isMobile ? 'column' : 'row',
            textAlign: 'center'
          }}>
            <Text style={{
              fontSize: isMobile ? '11px' : '13px',
              color: '#595959',
              fontWeight: 500
            }}>
              APROOS © {new Date().getFullYear()} - Sistema de Gestión de Empadronamiento y Auditoría
            </Text>
            {!isMobile && <div style={{ height: '20px', width: '1px', background: '#d9d9d9' }} />}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Text style={{
                fontSize: isMobile ? '11px' : '13px',
                color: '#8c8c8c',
                fontWeight: 500
              }}>
                Desarrollado por
              </Text>
              <img
                src="/logoaltaluna.png"
                alt="Alta Luna"
                style={{
                  height: isMobile ? '32px' : '42px',
                  objectFit: 'contain',
                  transition: 'all 0.3s ease',
                  filter: 'drop-shadow(0.5px 0.5px 0 rgba(0, 0, 0, 0.3)) drop-shadow(-0.5px -0.5px 0 rgba(0, 0, 0, 0.3)) drop-shadow(0.5px -0.5px 0 rgba(0, 0, 0, 0.3)) drop-shadow(-0.5px 0.5px 0 rgba(0, 0, 0, 0.3)) drop-shadow(0 4px 12px rgba(0, 0, 0, 0.35)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.25))'
                }}
                onMouseOver={(e) => {
                  if (!isMobile) {
                    e.target.style.transform = 'scale(1.08)';
                    e.target.style.filter = 'drop-shadow(0.5px 0.5px 0 rgba(0, 0, 0, 0.4)) drop-shadow(-0.5px -0.5px 0 rgba(0, 0, 0, 0.4)) drop-shadow(0.5px -0.5px 0 rgba(0, 0, 0, 0.4)) drop-shadow(-0.5px 0.5px 0 rgba(0, 0, 0, 0.4)) drop-shadow(0 6px 16px rgba(0, 0, 0, 0.45)) drop-shadow(0 3px 8px rgba(0, 0, 0, 0.3))';
                  }
                }}
                onMouseOut={(e) => {
                  if (!isMobile) {
                    e.target.style.transform = 'scale(1)';
                    e.target.style.filter = 'drop-shadow(0.5px 0.5px 0 rgba(0, 0, 0, 0.3)) drop-shadow(-0.5px -0.5px 0 rgba(0, 0, 0, 0.3)) drop-shadow(0.5px -0.5px 0 rgba(0, 0, 0, 0.3)) drop-shadow(-0.5px 0.5px 0 rgba(0, 0, 0, 0.3)) drop-shadow(0 4px 12px rgba(0, 0, 0, 0.35)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.25))';
                  }
                }}
              />
            </div>
          </div>
          <Text style={{
            fontSize: isMobile ? '10px' : '11px',
            color: '#bfbfbf'
          }}>
            Todos los derechos reservados
          </Text>
        </div>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
