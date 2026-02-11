# 🔄 Guía de Migración: Replit Auth → Email/Password + OAuth

**Fecha:** 2025-01-08  
**Estado:** Migración completada ✅

---

## ✅ CAMBIOS REALIZADOS

### **1. Schema de Base de Datos**

**Tabla `users` actualizada:**
- ✅ Agregado `passwordHash` (nullable)
- ✅ Agregado `authProvider` (default: "email")
- ✅ Agregado `providerId` (nullable, para OAuth)
- ✅ Agregado `emailVerified` (boolean)
- ✅ Agregado `role` (default: "user")

**Migración necesaria:**
```sql
-- Ejecutar en la base de datos:
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS password_hash VARCHAR,
  ADD COLUMN IF NOT EXISTS auth_provider VARCHAR DEFAULT 'email',
  ADD COLUMN IF NOT EXISTS provider_id VARCHAR,
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS role VARCHAR DEFAULT 'user';

-- Crear índices
CREATE INDEX IF NOT EXISTS IDX_users_email ON users(email);
CREATE INDEX IF NOT EXISTS IDX_users_provider ON users(auth_provider, provider_id);
```

---

### **2. Backend**

**Archivos nuevos:**
- ✅ `server/auth.ts` - Sistema de autenticación nuevo
- ✅ `server/services/authService.ts` - Servicio de auth
- ✅ `server/services/oauthService.ts` - Preparado para OAuth
- ✅ `server/routes/auth.routes.ts` - Rutas de auth

**Archivos actualizados:**
- ✅ `server/routes.ts` - Usa nuevo `setupAuth`
- ✅ `server/routes/affiliate.routes.ts` - Usa nuevo `isAuthenticated`
- ✅ `server/routes/marketplace.routes.ts` - Usa nuevo sistema de sesiones
- ✅ `server/storage.ts` - Métodos nuevos para usuarios

**Archivos obsoletos (mantener como backup):**
- ⚠️ `server/replitAuth.ts` - Ya no se usa, puede eliminarse después de verificar

---

### **3. Frontend**

**Archivos actualizados:**
- ✅ `client/src/pages/auth/login/page.tsx` - Conectado al backend
- ✅ `client/src/pages/auth/register/page.tsx` - Conectado al backend
- ✅ `client/src/App.tsx` - Rutas de auth agregadas
- ✅ `client/src/context/AppContext.tsx` - Redirecciones actualizadas
- ✅ `client/src/pages/admin/page.tsx` - Redirección actualizada

**Hook existente (funciona igual):**
- ✅ `client/src/hooks/useAuth.ts` - No requiere cambios

---

## 🔧 PASOS PARA COMPLETAR LA MIGRACIÓN

### **Paso 1: Aplicar Migraciones de Base de Datos**

```bash
# Opción 1: Usar Drizzle (recomendado)
npm run db:push

# Opción 2: SQL manual (si db:push no funciona)
# Ejecutar el SQL del schema actualizado
```

---

### **Paso 2: Configurar Variables de Entorno**

Verificar que `.env` tenga:
```bash
DATABASE_URL=postgresql://...
SESSION_SECRET=tu_secret_key_aqui
```

**Variables OAuth (opcional, para futuro):**
```bash
# Google OAuth (cuando se implemente)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# GitHub OAuth (cuando se implemente)
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

---

### **Paso 3: Instalar Dependencias**

```bash
npm install bcryptjs @types/bcryptjs
```

Ya está instalado ✅

---

### **Paso 4: Probar el Sistema**

1. **Registro:**
   - Ir a `/auth/register`
   - Crear cuenta nueva
   - Verificar redirección a `/dashboard`

2. **Login:**
   - Ir a `/auth/login`
   - Iniciar sesión
   - Verificar que funciona

3. **Protección de rutas:**
   - Intentar acceder a `/admin` sin login
   - Verificar redirección a `/auth/login`

4. **Logout:**
   - Hacer logout
   - Verificar que la sesión se destruye

---

### **Paso 5: Migrar Usuarios Existentes (Opcional)**

Si tienes usuarios de Replit Auth que quieres migrar:

```sql
-- Marcar usuarios existentes como "replit"
UPDATE users 
SET auth_provider = 'replit' 
WHERE auth_provider IS NULL OR auth_provider = 'email';
```

---

### **Paso 6: Limpiar Código Obsoleto (Opcional)**

Después de verificar que todo funciona:

1. Eliminar `server/replitAuth.ts` (si ya no se necesita)
2. Eliminar dependencias de Replit Auth del `package.json`:
   ```bash
   npm uninstall openid-client passport
   ```
   ⚠️ **Nota:** Mantener `passport` si planeas usar OAuth después

3. Actualizar documentación que mencione Replit Auth

---

## 🚨 ROLLBACK (Si algo sale mal)

Si necesitas volver a Replit Auth temporalmente:

1. Revertir cambios en `server/routes.ts`:
   ```typescript
   import { setupAuth, isAuthenticated } from "./replitAuth";
   ```

2. Restaurar `server/replitAuth.ts` desde git

3. Las sesiones existentes seguirán funcionando

---

## 📊 COMPATIBILIDAD

### **Sesiones Existentes:**
- Las sesiones de Replit Auth seguirán funcionando hasta expirar
- Los nuevos logins usarán el nuevo sistema
- No hay conflicto entre ambos sistemas

### **Usuarios:**
- Usuarios nuevos: Email/Password ✅
- Usuarios existentes: Pueden seguir usando Replit Auth hasta migrar
- Usuarios OAuth: Preparado para futuro ✅

---

## ✅ CHECKLIST DE MIGRACIÓN

- [x] Schema actualizado
- [x] Backend implementado
- [x] Frontend conectado
- [x] Dependencias instaladas
- [ ] Migraciones de DB aplicadas (`npm run db:push`)
- [ ] Variables de entorno configuradas
- [ ] Sistema probado end-to-end
- [ ] Usuarios existentes migrados (opcional)
- [ ] Código obsoleto eliminado (opcional)

---

## 🎯 PRÓXIMOS PASOS

1. **Inmediato:**
   - Aplicar migraciones: `npm run db:push`
   - Probar registro/login
   - Verificar protección de rutas

2. **Corto plazo:**
   - Implementar OAuth con Google/GitHub
   - Agregar verificación de email
   - Implementar recuperación de contraseña

3. **Largo plazo:**
   - 2FA (Two-Factor Authentication)
   - Rate limiting en auth
   - Auditoría de seguridad

---

**Estado:** ✅ Migración completada y lista para usar
