import { useState } from 'react';
import { Card, Form, Input, Button, message, Typography, Alert, Modal } from 'antd';
import { QrcodeOutlined, SafetyOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import QRCode from 'react-qr-code';
import api from '../config/api';

const { Title, Text, Paragraph } = Typography;

/**
 * Página pública para que pacientes generen tokens
 * Acceso mediante link en email (con id_solicitud_prestacion encriptado)
 */
const GenerarTokenPublico = () => {
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [tokenGenerado, setTokenGenerado] = useState(null);
  const [prestacionInfo, setPrestacionInfo] = useState(null);

  // Obtener parámetro encriptado del URL
  const codigo = searchParams.get('c'); // código de prestación encriptado

  const handleGenerarToken = async (values) => {
    setLoading(true);
    try {
      const response = await api.post('/tokens-prestaciones/generar-publico', {
        codigo_prestacion: codigo,
        dni_paciente: values.dni,
      });

      if (response.data.success) {
        setTokenGenerado(response.data.data.token);
        setPrestacionInfo(response.data.data.prestacion);
        message.success('Token generado exitosamente');
        form.resetFields();
      }
    } catch (error) {
      console.error('Error al generar token:', error);
      message.error(
        error.response?.data?.message ||
        'Error al generar token. Verifique su DNI o contacte a APROOS.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopiarToken = () => {
    navigator.clipboard.writeText(tokenGenerado);
    message.success('Token copiado al portapapeles');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1BA39C 0%, #148F89 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <Card
        style={{
          maxWidth: 600,
          width: '100%',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          borderRadius: 20,
          border: 'none',
          overflow: 'hidden'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <img
            src="/logo.png"
            alt="APROOS Logo"
            style={{
              maxWidth: '200px',
              height: 'auto',
              marginBottom: 16,
              display: 'block',
              margin: '0 auto 16px auto'
            }}
          />
          <Title level={2} style={{ margin: 0, color: '#1BA39C' }}>
            Generar Token de Prestación
          </Title>
          <Paragraph type="secondary" style={{ marginTop: 8 }}>
            APROOS - Sistema de Apoyo para la Inclusión de la Discapacidad
          </Paragraph>
        </div>

        <Alert
          message="Instrucciones"
          description={
            <>
              <p>1. Ingrese su DNI (sin puntos ni espacios)</p>
              <p>2. Genere el token haciendo clic en el botón</p>
              <p>3. El token es válido por 30 minutos</p>
              <p>4. Comparta el código con su prestador para consumir el servicio</p>
            </>
          }
          type="info"
          icon={<SafetyOutlined />}
          showIcon
          style={{ marginBottom: 24 }}
        />

        {!tokenGenerado ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleGenerarToken}
          >
            <Form.Item
              label="DNI del Paciente"
              name="dni"
              rules={[
                { required: true, message: 'Por favor ingrese su DNI' },
                { pattern: /^\d{7,8}$/, message: 'DNI inválido (7 u 8 dígitos)' }
              ]}
            >
              <Input
                size="large"
                placeholder="Ej: 12345678"
                maxLength={8}
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                block
                style={{
                  height: 56,
                  fontSize: 18,
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #1BA39C 0%, #148F89 100%)',
                  border: 'none',
                  borderRadius: 12,
                  boxShadow: '0 4px 15px rgba(27, 163, 156, 0.4)',
                  transition: 'all 0.3s ease'
                }}
              >
                🎫 Generar Token
              </Button>
            </Form.Item>
          </Form>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <Alert
              message="¡Token Generado Exitosamente!"
              type="success"
              showIcon
              style={{ marginBottom: 24 }}
            />

            {prestacionInfo && (
              <div style={{ marginBottom: 24, textAlign: 'left' }}>
                <Text strong>Prestación:</Text>
                <Paragraph>{prestacionInfo.descripcion}</Paragraph>
                <Text strong>Cantidad disponible:</Text>
                <Paragraph>{prestacionInfo.cantidad_disponible}</Paragraph>
              </div>
            )}

            <div style={{
              padding: 32,
              background: 'linear-gradient(135deg, #f0f9f8 0%, #e8f5f4 100%)',
              borderRadius: 16,
              marginBottom: 24,
              border: '3px solid #1BA39C',
              boxShadow: '0 4px 20px rgba(27, 163, 156, 0.15)'
            }}>
              <Text type="secondary" style={{ display: 'block', marginBottom: 12, fontSize: 16 }}>
                Su código de token:
              </Text>
              <Title level={1} style={{
                margin: '16px 0',
                color: '#1BA39C',
                letterSpacing: 8,
                fontSize: 42,
                fontWeight: 800,
                textShadow: '2px 2px 4px rgba(0,0,0,0.1)'
              }}>
                {tokenGenerado}
              </Title>
              <Button
                type="primary"
                onClick={handleCopiarToken}
                block
                size="large"
                style={{
                  height: 50,
                  fontSize: 16,
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #1BA39C 0%, #148F89 100%)',
                  border: 'none',
                  borderRadius: 10,
                  boxShadow: '0 4px 15px rgba(27, 163, 156, 0.4)'
                }}
              >
                📋 Copiar Código
              </Button>
            </div>

            <div style={{
              marginBottom: 24,
              padding: 24,
              background: 'white',
              borderRadius: 16,
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}>
              <div style={{
                padding: 16,
                background: 'white',
                borderRadius: 12,
                display: 'inline-block',
                margin: '0 auto',
                boxShadow: '0 0 0 8px #f0f9f8'
              }}>
                <QRCode
                  value={tokenGenerado}
                  size={220}
                  style={{ display: 'block' }}
                />
              </div>
              <Text type="secondary" style={{ display: 'block', marginTop: 16, fontSize: 14, fontWeight: 500 }}>
                📱 También puede escanear este código QR
              </Text>
            </div>

            <Alert
              message="Importante"
              description={
                <>
                  <p>• Este token es válido por 30 minutos</p>
                  <p>• Solo puede usarse una vez</p>
                  <p>• Compártalo únicamente con su prestador</p>
                </>
              }
              type="warning"
              showIcon
              style={{ marginTop: 16 }}
            />

            <Button
              onClick={() => {
                setTokenGenerado(null);
                setPrestacionInfo(null);
              }}
              block
              size="large"
              style={{
                marginTop: 16,
                height: 48,
                fontSize: 16,
                borderRadius: 10,
                borderColor: '#1BA39C',
                color: '#1BA39C',
                fontWeight: 600
              }}
            >
              Generar Otro Token
            </Button>
          </div>
        )}

        <div style={{ marginTop: 24, textAlign: 'center', paddingTop: 24, borderTop: '1px solid #f0f0f0' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            ¿Problemas para generar el token?<br />
            Contacte a APROOS o consulte con su prestador
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default GenerarTokenPublico;
