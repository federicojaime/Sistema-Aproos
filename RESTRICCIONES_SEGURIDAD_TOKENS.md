# Restricciones de Seguridad - Sistema de Tokens

## ✅ Cambios Implementados

### 🔒 **SOLO PROVEEDORES pueden validar tokens**

---

## 1. **Middleware de Roles**

### Archivo: `backend/src/middleware/auth.js`

**Nuevo middleware agregado:**
```javascript
export const checkRole = (...allowedRoles) => {
  // Verifica que el usuario tenga uno de los roles permitidos
  // Si no tiene el rol, devuelve 403 Forbidden
}
```

**Uso:**
```javascript
router.post('/validar',
  authenticate,           // 1. Verifica que esté autenticado
  checkRole('PROVEEDOR'), // 2. Verifica que sea PROVEEDOR
  validarToken            // 3. Ejecuta el controlador
);
```

---

## 2. **Rutas Protegidas**

### Archivo: `backend/src/routes/tokenPrestacion.routes.js`

**Antes:**
```javascript
router.post('/validar', authenticate, validarToken);
// ❌ Cualquier usuario autenticado podía validar
```

**Ahora:**
```javascript
router.post('/validar', authenticate, checkRole('PROVEEDOR'), validarToken);
// ✅ SOLO proveedores pueden acceder
```

---

## 3. **Validación de Prestador Asignado**

### Archivo: `backend/src/controllers/tokenPrestacionController.js`

**Validación agregada:**
```javascript
// El proveedor SOLO puede validar tokens de prestaciones asignadas a ÉL
if (tokenData.id_prestador_referencia !== id_proveedor) {
  return res.status(403).json({
    success: false,
    message: 'No tiene autorización para validar este token. El token pertenece a otro prestador.'
  });
}
```

**Flujo de Validación:**
1. ✅ Token existe y es válido
2. ✅ Token no expiró
3. ✅ Token no fue usado
4. ✅ **NUEVO:** El proveedor que valida es el mismo asignado a la prestación
5. ✅ Hay cantidad disponible

---

## 4. **Menú Frontend Restringido**

### Archivo: `frontend/src/layouts/MainLayout.jsx`

**Antes:**
```javascript
// Visible para PROVEEDOR, AUDITOR, ADMIN, SUPER_ADMIN
if (hasPermission('SAID_VER') || hasAnyRole(['PROVEEDOR', 'AUDITOR', 'ADMIN', 'SUPER_ADMIN'])) {
  // Mostrar menú "Validar Token"
}
```

**Ahora:**
```javascript
// SOLO visible para PROVEEDOR
if (hasAnyRole(['PROVEEDOR'])) {
  menuItems.push({
    key: '/validar-token',
    icon: <ScanOutlined />,
    label: 'Validar Token',
    onClick: () => navigate('/validar-token'),
  });
}
```

---

## 🔐 Niveles de Seguridad Implementados

### **Nivel 1: Frontend** 🖥️
- ❌ Admins y Auditores NO ven el menú "Validar Token"
- ✅ SOLO Proveedores ven el menú

### **Nivel 2: API Route** 🛡️
- ❌ Request sin autenticación → 401 Unauthorized
- ❌ Request de usuario que no es PROVEEDOR → 403 Forbidden
- ✅ Solo requests de usuarios con rol PROVEEDOR pasan

### **Nivel 3: Business Logic** 🔒
- ❌ Proveedor A intenta validar token de Proveedor B → 403 Forbidden
- ❌ Token de prestación no asignada al proveedor → 403 Forbidden
- ✅ Solo el proveedor ASIGNADO a la prestación puede validar

---

## 📊 Flujo Completo de Seguridad

```
┌─────────────────────────────────────────────────────┐
│  Usuario intenta validar token                      │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  ¿Tiene JWT válido?                                 │
│  ❌ NO  → 401 Unauthorized                          │
│  ✅ SÍ  → Continuar                                 │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  ¿El rol es PROVEEDOR?                              │
│  ❌ NO  → 403 Forbidden (Admin/Auditor)             │
│  ✅ SÍ  → Continuar                                 │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  ¿El token pertenece a prestación del proveedor?    │
│  ❌ NO  → 403 Forbidden (Token de otro proveedor)   │
│  ✅ SÍ  → Validar token                             │
└─────────────────────────────────────────────────────┘
```

---

## 🧪 Casos de Prueba

### ✅ **Caso 1: Proveedor Correcto**
```
Usuario: proveedor@aproos.com (rol: PROVEEDOR, id_proveedor: 5)
Token: ABC123
Prestación asignada a: Proveedor ID 5
Resultado: ✅ Token validado exitosamente
```

### ❌ **Caso 2: Admin intenta validar**
```
Usuario: admin@aproos.com (rol: ADMIN)
Token: ABC123
Resultado: ❌ 403 Forbidden - "Se requiere rol: PROVEEDOR"
```

### ❌ **Caso 3: Proveedor equivocado**
```
Usuario: proveedor1@aproos.com (rol: PROVEEDOR, id_proveedor: 5)
Token: XYZ789
Prestación asignada a: Proveedor ID 8
Resultado: ❌ 403 Forbidden - "El token pertenece a otro prestador"
```

### ❌ **Caso 4: Sin autenticación**
```
Request sin JWT
Resultado: ❌ 401 Unauthorized - "No se proporcionó token de autenticación"
```

---

## 🔧 Configuración Requerida

### 1. **Roles en la Base de Datos**
Asegurarse que exista el rol `PROVEEDOR` en `sist_roles`:
```sql
SELECT * FROM sist_roles WHERE nombre = 'PROVEEDOR';
```

### 2. **Usuarios Proveedores**
Los usuarios proveedores deben tener:
- ✅ Rol `PROVEEDOR` asignado
- ✅ Campo `id_proveedor` o similar que los vincule con prestadores

### 3. **Prestaciones con Prestador**
Las prestaciones deben tener:
- ✅ `tipo_prestador` (DII, DIS, TRD)
- ✅ `id_prestador_referencia` (ID del prestador asignado)

---

## 📝 Mensajes de Error

| Código | Mensaje | Causa |
|--------|---------|-------|
| 401 | "Usuario no autenticado" | No hay JWT o es inválido |
| 403 | "Se requiere uno de los siguientes roles: PROVEEDOR" | Usuario no es proveedor |
| 403 | "No tiene autorización para validar este token. El token pertenece a otro prestador." | Proveedor intenta validar token de otro |
| 404 | "Token no encontrado" | Código de token no existe |
| 400 | "Este token ya fue utilizado" | Token ya consumido |
| 400 | "El token ha expirado" | Token venció (>30 min) |

---

## ✅ Resumen de Archivos Modificados

1. **`backend/src/middleware/auth.js`**
   - ✅ Agregado: middleware `checkRole()`

2. **`backend/src/routes/tokenPrestacion.routes.js`**
   - ✅ Modificado: ruta `/validar` con `checkRole('PROVEEDOR')`

3. **`backend/src/controllers/tokenPrestacionController.js`**
   - ✅ Agregado: validación `id_prestador_referencia === id_proveedor`

4. **`frontend/src/layouts/MainLayout.jsx`**
   - ✅ Modificado: menú visible solo para rol `PROVEEDOR`

---

## 🚀 Testing

### Probar con Postman/Thunder Client:

**1. Como Proveedor (debe funcionar):**
```http
POST /api/tokens-prestaciones/validar
Authorization: Bearer <token_de_proveedor>
Content-Type: application/json

{
  "token": "ABC123",
  "id_proveedor": 5,
  "observaciones": "Servicio prestado correctamente"
}
```

**2. Como Admin (debe fallar):**
```http
POST /api/tokens-prestaciones/validar
Authorization: Bearer <token_de_admin>
Content-Type: application/json

{
  "token": "ABC123",
  "id_proveedor": 5
}

Response: 403 Forbidden
```

---

**🔒 SISTEMA COMPLETAMENTE ASEGURADO**

✅ Solo proveedores pueden validar
✅ Solo pueden validar sus propios tokens
✅ Validación en múltiples niveles
✅ Mensajes de error claros

---

*APROOS © 2025 - Sistema de Gestión Seguro*
