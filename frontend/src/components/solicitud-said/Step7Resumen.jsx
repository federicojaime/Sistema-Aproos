import { Descriptions, Card, Divider, Table, Tag, Alert } from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  IdcardOutlined,
  BankOutlined,
  CarOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons';
import useAuthStore from '../../store/useAuthStore';

const Step7Resumen = ({ formData, prestadoresDII, prestadoresDIS, prestadoresTRD, todasLasPrestaciones }) => {
  const { afiliado, familiar, cud } = formData;

  const user = useAuthStore((state) => state.user);
  const esProveedor = user?.roles?.includes('PROVEEDOR') || user?.roles?.includes('PROVEEDOR_ADMIN');
  const puedeVerPrecios = !esProveedor;

  const calcularTotalGeneral = () => {
    return todasLasPrestaciones.reduce((total, item) => {
      return total + ((item.valor_unitario || 0) * (item.frecuencia_mensual || 0));
    }, 0);
  };

  const columnasBase = [
    {
      title: 'Tipo',
      dataIndex: 'tipo_prestador',
      key: 'tipo',
      width: 80,
      render: (tipo) => <Tag color={tipo === 'DII' ? 'blue' : tipo === 'DIS' ? 'green' : 'orange'}>{tipo}</Tag>,
    },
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
    {
      title: 'Frecuencia',
      dataIndex: 'frecuencia_mensual',
      key: 'frecuencia',
      width: 100,
      align: 'center',
      render: (freq) => (
        <Tag color="purple" style={{ fontWeight: 600 }}>
          {freq} {freq === 1 ? 'vez/mes' : 'veces/mes'}
        </Tag>
      ),
    },
  ];

  const columnasPrecio = puedeVerPrecios ? [
    {
      title: 'Valor Unit.',
      dataIndex: 'valor_unitario',
      key: 'valor',
      width: 120,
      render: (valor) => `$ ${parseFloat(valor || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
    },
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

  const columnasPrestaciones = [...columnasBase, ...columnasPrecio];

  return (
    <div>
      <Alert
        message="Revise cuidadosamente todos los datos antes de enviar la solicitud"
        description="Una vez enviada, la solicitud quedará en estado PENDIENTE y será asignada a un auditor para su revisión."
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      {/* Datos del Afiliado */}
      <Card
        title={
          <span>
            <UserOutlined style={{ marginRight: 8 }} />
            Datos del Afiliado
          </span>
        }
        style={{ marginBottom: 16 }}
      >
        <Descriptions column={2} size="small" bordered>
          <Descriptions.Item label="Apellido y Nombre" span={2}>
            <strong>{afiliado?.apellido_afiliado} {afiliado?.nombre_afiliado}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="DNI">{afiliado?.dni_afiliado}</Descriptions.Item>
          <Descriptions.Item label="N° Afiliado">{afiliado?.numero_afiliado || '-'}</Descriptions.Item>
          <Descriptions.Item label="Dirección" span={2}>{afiliado?.direccion_domicilio}</Descriptions.Item>
          <Descriptions.Item label="Localidad">{afiliado?.localidad}</Descriptions.Item>
          <Descriptions.Item label="Teléfono">{afiliado?.telefono_contacto_1}</Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Familiar Responsable */}
      {(familiar?.familiar_nombre || familiar?.familiar_apellido) && (
        <Card
          title={
            <span>
              <TeamOutlined style={{ marginRight: 8 }} />
              Familiar Responsable
            </span>
          }
          style={{ marginBottom: 16 }}
        >
          <Descriptions column={2} size="small" bordered>
            <Descriptions.Item label="Nombre">{familiar?.familiar_apellido} {familiar?.familiar_nombre}</Descriptions.Item>
            <Descriptions.Item label="Vínculo">{familiar?.familiar_vinculo || '-'}</Descriptions.Item>
            <Descriptions.Item label="Teléfono">{familiar?.familiar_telefono_1 || '-'}</Descriptions.Item>
            <Descriptions.Item label="Email">{familiar?.familiar_email || '-'}</Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      {/* CUD */}
      <Card
        title={
          <span>
            <IdcardOutlined style={{ marginRight: 8 }} />
            Certificado Único de Discapacidad
          </span>
        }
        style={{ marginBottom: 16 }}
      >
        <Descriptions column={2} size="small" bordered>
          <Descriptions.Item label="Número de CUD">{cud?.cud_numero}</Descriptions.Item>
          <Descriptions.Item label="Plazo de Validez">{cud?.cud_plazo_validez || '-'}</Descriptions.Item>
          {cud?.orientacion_prestacional && (
            <Descriptions.Item label="Orientación Prestacional" span={2}>
              {cud?.orientacion_prestacional}
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>

      {/* Prestadores DII - Solo visible para admin/auditores */}
      {!esProveedor && prestadoresDII && prestadoresDII.length > 0 && (
        <Card
          title={
            <span>
              <BankOutlined style={{ marginRight: 8 }} />
              Prestadores Institucionales (DII) - {prestadoresDII.length}
            </span>
          }
          style={{ marginBottom: 16 }}
        >
          {prestadoresDII.map((prest, index) => (
            <div key={index} style={{ marginBottom: index < prestadoresDII.length - 1 ? 16 : 0 }}>
              <strong>{prest.razon_social}</strong> - CUIT: {prest.cuit}
              {index < prestadoresDII.length - 1 && <Divider style={{ margin: '12px 0' }} />}
            </div>
          ))}
        </Card>
      )}

      {/* Prestadores DIS - Solo visible para admin/auditores */}
      {!esProveedor && prestadoresDIS && prestadoresDIS.length > 0 && (
        <Card
          title={
            <span>
              <UserOutlined style={{ marginRight: 8 }} />
              Prestadores Individuales (DIS) - {prestadoresDIS.length}
            </span>
          }
          style={{ marginBottom: 16 }}
        >
          {prestadoresDIS.map((prest, index) => (
            <div key={index} style={{ marginBottom: index < prestadoresDIS.length - 1 ? 16 : 0 }}>
              <strong>{prest.razon_social}</strong> - CUIT: {prest.cuit}
              {index < prestadoresDIS.length - 1 && <Divider style={{ margin: '12px 0' }} />}
            </div>
          ))}
        </Card>
      )}

      {/* Prestadores TRD - Solo visible para admin/auditores */}
      {!esProveedor && prestadoresTRD && prestadoresTRD.length > 0 && (
        <Card
          title={
            <span>
              <CarOutlined style={{ marginRight: 8 }} />
              Prestadores de Transporte (TRD) - {prestadoresTRD.length}
            </span>
          }
          style={{ marginBottom: 16 }}
        >
          {prestadoresTRD.map((prest, index) => (
            <div key={index} style={{ marginBottom: index < prestadoresTRD.length - 1 ? 16 : 0 }}>
              <strong>{prest.razon_social}</strong> - CUIT: {prest.cuit}
              {prest.rutas && prest.rutas.length > 0 && (
                <div style={{ marginLeft: 16, marginTop: 8, fontSize: 12, color: '#666' }}>
                  {prest.rutas.length} ruta(s) configurada(s)
                </div>
              )}
              {index < prestadoresTRD.length - 1 && <Divider style={{ margin: '12px 0' }} />}
            </div>
          ))}
        </Card>
      )}

      {/* Prestaciones Solicitadas */}
      <Card
        title={
          <span>
            <ShoppingCartOutlined style={{ marginRight: 8 }} />
            Prestaciones Solicitadas - {todasLasPrestaciones.length}
          </span>
        }
      >
        <Table
          columns={columnasPrestaciones}
          dataSource={todasLasPrestaciones}
          pagination={false}
          scroll={{ x: 800 }}
          summary={puedeVerPrecios ? () => (
            <Table.Summary fixed>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={5} align="right">
                  <strong style={{ fontSize: 16 }}>Total Mensual Estimado:</strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={1}>
                  <strong style={{ fontSize: 18, color: '#1BA39C' }}>
                    $ {calcularTotalGeneral().toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </strong>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          ) : undefined}
        />
      </Card>
    </div>
  );
};

export default Step7Resumen;
