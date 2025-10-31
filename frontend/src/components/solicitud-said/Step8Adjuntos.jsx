import { useState } from 'react';
import { Upload, Button, Card, List, Tag, message, Typography, Space, Popconfirm, Alert } from 'antd';
import {
  UploadOutlined,
  FileTextOutlined,
  DeleteOutlined,
  EyeOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import api from '../../config/api';

const { Title, Text } = Typography;
const { Dragger } = Upload;

const Step8Adjuntos = ({ idSolicitud, adjuntos, onAdjuntosChange }) => {
  const [uploading, setUploading] = useState(false);

  const tiposDocumento = [
    { value: 'CUD', label: 'Certificado Único de Discapacidad', color: 'blue' },
    { value: 'INDICACION_MEDICA', label: 'Indicación Integral de Tratamiento', color: 'green' },
    { value: 'FORMULARIO_FIM', label: 'Formulario FIM', color: 'orange' },
    { value: 'HISTORIA_CLINICA', label: 'Resumen de Historia Clínica', color: 'purple' },
    { value: 'OTRO', label: 'Otro Documento', color: 'default' },
  ];

  const getTipoDocumento = (tipo) => {
    return tiposDocumento.find(t => t.value === tipo) || tiposDocumento[4];
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleUpload = async (file, tipoDocumento) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('archivo', file);
      formData.append('tipo_documento', tipoDocumento);

      const response = await api.post(`/solicitudes-said/${idSolicitud}/adjuntos`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      message.success('Archivo subido exitosamente');

      // Actualizar lista de adjuntos
      if (onAdjuntosChange) {
        onAdjuntosChange();
      }

      return true;
    } catch (error) {
      message.error(error.response?.data?.message || error.message || 'Error al subir archivo');
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (idAdjunto) => {
    try {
      await api.delete(`/solicitudes-adjuntos/${idAdjunto}`);
      message.success('Archivo eliminado');

      // Actualizar lista de adjuntos
      if (onAdjuntosChange) {
        onAdjuntosChange();
      }
    } catch (error) {
      message.error(error.response?.data?.message || error.message || 'Error al eliminar archivo');
    }
  };

  const handleDownload = async (idAdjunto, nombreOriginal) => {
    try {
      const response = await api.get(`/solicitudes-adjuntos/${idAdjunto}/download`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', nombreOriginal);
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      message.error('Error al descargar archivo');
      console.error(error);
    }
  };

  // Validar que tenemos un ID de solicitud válido
  if (!idSolicitud) {
    return (
      <Alert
        message="Error"
        description="No se pudo obtener el ID de la solicitud. Por favor, intente nuevamente."
        type="error"
        showIcon
      />
    );
  }

  return (
    <div>
      <Alert
        message="Documentación Requerida"
        description={
          <div>
            <p>Por favor adjunte los siguientes documentos:</p>
            <ul style={{ marginTop: 8, paddingLeft: 20 }}>
              <li>Copia de Certificado Único de Discapacidad (CUD)</li>
              <li>Indicación Integral de Tratamiento (elaborado por médico especialista)</li>
              <li>Formulario FIM</li>
              <li>Resumen de Historia Clínica y fundamentación del plan de Tratamiento</li>
            </ul>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Formatos permitidos: PDF, imágenes (JPG, PNG), Word, Excel. Tamaño máximo: 10MB por archivo.
            </Text>
          </div>
        }
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      {/* Sección para cada tipo de documento */}
      {tiposDocumento.map((tipo) => {
        const adjuntosDelTipo = adjuntos.filter(a => a.tipo_documento === tipo.value);

        return (
          <Card
            key={tipo.value}
            title={
              <Space>
                <FileTextOutlined />
                <span>{tipo.label}</span>
                {adjuntosDelTipo.length > 0 && (
                  <Tag color="success">{adjuntosDelTipo.length} archivo(s)</Tag>
                )}
              </Space>
            }
            style={{ marginBottom: 16 }}
            size="small"
          >
            <Dragger
              name="archivo"
              multiple={false}
              showUploadList={false}
              beforeUpload={(file) => {
                handleUpload(file, tipo.value);
                return false; // Prevenir upload automático
              }}
              disabled={uploading}
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">
                Haga click o arrastre el archivo aquí
              </p>
              <p className="ant-upload-hint">
                PDF, imágenes, Word o Excel (máx. 10MB)
              </p>
            </Dragger>

            {/* Lista de archivos subidos para este tipo */}
            {adjuntosDelTipo.length > 0 && (
              <List
                style={{ marginTop: 16 }}
                dataSource={adjuntosDelTipo}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Button
                        type="link"
                        icon={<EyeOutlined />}
                        onClick={() => handleDownload(item.id_adjunto, item.nombre_original)}
                      >
                        Ver
                      </Button>,
                      <Popconfirm
                        title="¿Eliminar este archivo?"
                        onConfirm={() => handleDelete(item.id_adjunto)}
                        okText="Sí"
                        cancelText="No"
                      >
                        <Button
                          type="link"
                          danger
                          icon={<DeleteOutlined />}
                        >
                          Eliminar
                        </Button>
                      </Popconfirm>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<FileTextOutlined style={{ fontSize: 24, color: '#1890ff' }} />}
                      title={item.nombre_original}
                      description={
                        <Space split="|">
                          <Text type="secondary">{formatFileSize(item.tamanio)}</Text>
                          <Text type="secondary">
                            {new Date(item.fecha_subida).toLocaleDateString('es-AR')}
                          </Text>
                          {item.subido_por && (
                            <Text type="secondary">Por: {item.subido_por}</Text>
                          )}
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        );
      })}

      {/* Resumen total */}
      <Card size="small" style={{ marginTop: 16, background: '#f5f5f5' }}>
        <Space>
          <FileTextOutlined />
          <Text strong>Total de archivos adjuntos: {adjuntos.length}</Text>
        </Space>
      </Card>
    </div>
  );
};

export default Step8Adjuntos;
