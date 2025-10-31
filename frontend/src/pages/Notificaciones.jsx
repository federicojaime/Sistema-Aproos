import { useState, useEffect } from 'react';
import {
  List,
  Card,
  Badge,
  Button,
  Space,
  Tag,
  Typography,
  Empty,
  Tabs,
  message,
  Popconfirm,
} from 'antd';
import {
  BellOutlined,
  CheckOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/es';
import api from '../config/api';

dayjs.extend(relativeTime);
dayjs.locale('es');

const { Title, Text } = Typography;

const Notificaciones = () => {
  const navigate = useNavigate();
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('todas');

  useEffect(() => {
    fetchNotificaciones();
  }, []);

  const fetchNotificaciones = async () => {
    setLoading(true);
    try {
      const response = await api.get('/notificaciones');
      setNotificaciones(response.data.data);
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al cargar notificaciones');
    } finally {
      setLoading(false);
    }
  };

  const getIconByType = (tipo) => {
    const icons = {
      info: <InfoCircleOutlined style={{ color: '#1890ff' }} />,
      success: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      warning: <WarningOutlined style={{ color: '#faad14' }} />,
      error: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />,
    };
    return icons[tipo] || <BellOutlined />;
  };

  const getTagColorByType = (tipo) => {
    const colors = {
      info: 'blue',
      success: 'green',
      warning: 'orange',
      error: 'red',
    };
    return colors[tipo] || 'default';
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notificaciones/${id}/leer`);
      setNotificaciones(prev =>
        prev.map(n => (n.id_notificacion === id ? { ...n, leida: 1 } : n))
      );
      message.success('Notificación marcada como leída');
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al marcar notificación');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notificaciones/leer-todas');
      setNotificaciones(prev => prev.map(n => ({ ...n, leida: 1 })));
      message.success('Todas las notificaciones marcadas como leídas');
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al marcar notificaciones');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notificaciones/${id}`);
      setNotificaciones(prev => prev.filter(n => n.id_notificacion !== id));
      message.success('Notificación eliminada');
    } catch (error) {
      message.error(error.response?.data?.message || 'Error al eliminar notificación');
    }
  };

  const handleClickNotificacion = (notif) => {
    if (!notif.leida) {
      handleMarkAsRead(notif.id_notificacion);
    }
    if (notif.url) {
      navigate(notif.url);
    }
  };

  // Filtrar notificaciones según tab activa
  const notificacionesFiltradas = notificaciones.filter(n => {
    if (activeTab === 'todas') return true;
    if (activeTab === 'noLeidas') return !n.leida;
    if (activeTab === 'leidas') return n.leida;
    return true;
  });

  const noLeidasCount = notificaciones.filter(n => !n.leida).length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <Title level={2}>
            <BellOutlined /> Notificaciones
          </Title>
          <Text type="secondary">
            Tienes {noLeidasCount} notificación{noLeidasCount !== 1 ? 'es' : ''} sin leer
          </Text>
        </div>

        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchNotificaciones}
            loading={loading}
          >
            Actualizar
          </Button>
          {notificaciones.length > 0 && (
            <>
              <Button
                icon={<CheckOutlined />}
                onClick={handleMarkAllAsRead}
                disabled={noLeidasCount === 0}
              >
                Marcar todas como leídas
              </Button>
            </>
          )}
        </Space>
      </div>

      {/* Tabs */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'todas',
              label: `Todas (${notificaciones.length})`,
            },
            {
              key: 'noLeidas',
              label: (
                <Badge count={noLeidasCount} offset={[10, 0]}>
                  <span className="mr-2">No leídas</span>
                </Badge>
              ),
            },
            {
              key: 'leidas',
              label: `Leídas (${notificaciones.filter(n => n.leida).length})`,
            },
          ]}
        />

        {/* Lista de notificaciones */}
        {notificacionesFiltradas.length === 0 ? (
          <Empty
            description="No hay notificaciones"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <List
            itemLayout="horizontal"
            dataSource={notificacionesFiltradas}
            renderItem={(item) => (
              <List.Item
                className={`cursor-pointer hover:bg-gray-50 transition-colors px-4 py-3 ${
                  !item.leida ? 'bg-blue-50' : ''
                }`}
                actions={[
                  !item.leida && (
                    <Button
                      type="link"
                      size="small"
                      icon={<CheckOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkAsRead(item.id_notificacion);
                      }}
                    >
                      Marcar leída
                    </Button>
                  ),
                  <Popconfirm
                    title="¿Eliminar notificación?"
                    onConfirm={() => handleDelete(item.id_notificacion)}
                    okText="Sí"
                    cancelText="No"
                  >
                    <Button
                      type="link"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={(e) => e.stopPropagation()}
                    >
                      Eliminar
                    </Button>
                  </Popconfirm>,
                ]}
                onClick={() => handleClickNotificacion(item)}
              >
                <List.Item.Meta
                  avatar={
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100">
                      {getIconByType(item.tipo)}
                    </div>
                  }
                  title={
                    <div className="flex items-center gap-2">
                      <span className={!item.leida ? 'font-bold' : ''}>
                        {item.titulo}
                      </span>
                      <Tag color={getTagColorByType(item.tipo)} className="ml-2">
                        {item.tipo}
                      </Tag>
                      {!item.leida && (
                        <Badge status="processing" className="ml-2" />
                      )}
                    </div>
                  }
                  description={
                    <div>
                      <Text>{item.mensaje}</Text>
                      <div className="mt-1">
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {dayjs(item.fecha_creacion).fromNow()}
                        </Text>
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
};

export default Notificaciones;
