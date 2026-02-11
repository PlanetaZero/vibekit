# 🔐 Arquitectura de Autenticación - VibeKit

**Fecha:** 2025-01-08  
**Sistema Actual:** Email/Password tradicional  
**Preparado para:** OAuth (Google/GitHub)

---

## 📋 RESUMEN

VibeKit ahora usa un sistema de autenticación modular basado en **Email/Password tradicional**, con arquitectura preparada para agregar **OAuth** (Google/GitHub) en el futuro.

---

## 🏗️ ARQUITECTURA ACTUAL

### **1. Base de Datos**

**Tabla `users` actualizada:**
```typescript
{
  id: string (UUID)
  email: string (unique, required)
  passwordHash: string | null (null para usuarios OAuth)
  firstName: string | null
  lastName: string | null
  profileImageUrl: string | null
  authProvider: "email" | "google" | "github" | "replit" (default: "email")
  providerId: string | null (ID del proveedor OAuth)
  emailVerified: boolean (default: false)
  role: "user" | "admin" (default: "user")
  createdAt: timestamp
  updatedAt: timestamp
}
```

**Índices:**
- `email` (único)
- `authProvider + providerId` (para búsqueda OAuth)

---

### **2. Backend - Servicios**

#### **AuthService** (`server/services/authService.ts`)
Maneja autenticación email/password y preparado para OAuth:

**Métodos principales:**
- `register(data)` - Registro con email/password
- `login(data)` - Login con email/password
- `findOrCreateOAuthUser(data)` - Crear/actualizar usuario OAuth
- `verifyPassword(userId, password)` - Verificar contraseña
- `changePassword(userId, current, new)` - Cambiar contraseña
- `getUser(userId)` - Obtener usuario por ID

**Características:**
- ✅ Validación con Zod
- ✅ Hash de contraseñas con bcryptjs
- ✅ Manejo de errores robusto
- ✅ Soporte para usuarios OAuth (preparado)

---

#### **OAuthService** (`server/services/oauthService.ts`)
Preparado para futura implementación de OAuth:

**Métodos (a implementar):**
- `handleOAuthCallback(profile)` - Procesar callback OAuth
- `getAuthorizationUrl(provider, redirectUri)` - Obtener URL de autorización

**Estado:** Estructura lista, pendiente implementación con Passport.js

---

### **3. Backend - Rutas**

#### **Auth Routes** (`server/routes/auth.routes.ts`)

**Endpoints:**
- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/user` - Obtener usuario actual

**Flujo de sesión:**
- Usa `express-session` con almacenamiento en PostgreSQL
- Session ID almacenado en cookie `connect.sid`
- `userId` almacenado en `req.session.userId`

---

#### **OAuth Routes** (Futuro - `server/routes/oauth.routes.ts`)

**Endpoints planificados:**
- `GET /api/auth/google` - Iniciar OAuth con Google
- `GET /api/auth/google/callback` - Callback de Google
- `GET /api/auth/github` - Iniciar OAuth con GitHub
- `GET /api/auth/github/callback` - Callback de GitHub

---

### **4. Backend - Middleware**

#### **Auth Middleware** (`server/auth.ts`)

**`setupAuth(app)`** - Configura sesiones:
- Express Session con PostgreSQL store
- Cookie seguro en producción
- TTL de 7 días

**`isAuthenticated`** - Middleware de protección:
- Verifica `req.session.userId`
- Valida que el usuario existe en DB
- Adjunta `req.user` para uso en rutas

---

### **5. Frontend**

#### **Hooks**

**`useAuth()`** (`client/src/hooks/useAuth.ts`):
```typescript
{
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}
```

Consulta `/api/auth/user` para obtener usuario actual.

---

#### **Páginas**

**Login** (`client/src/pages/auth/login/page.tsx`):
- Formulario email/password ✅
- Botones OAuth (deshabilitados, preparados) ✅
- Redirección a dashboard después de login ✅

**Register** (`client/src/pages/auth/register/page.tsx`):
- Formulario completo ✅
- Validación de contraseña (mínimo 8 caracteres) ✅
- Botones OAuth (deshabilitados, preparados) ✅

---

## 🔄 FLUJO DE AUTENTICACIÓN

### **Registro (Email/Password)**

```
1. Usuario completa formulario → POST /api/auth/register
2. Backend valida datos → AuthService.register()
3. Backend hashea contraseña → bcrypt.hash()
4. Backend crea usuario en DB → storage.createUser()
5. Backend crea sesión → req.session.userId = user.id
6. Frontend recibe respuesta → Redirige a /dashboard
```

### **Login (Email/Password)**

```
1. Usuario completa formulario → POST /api/auth/login
2. Backend busca usuario → storage.getUserByEmail()
3. Backend verifica contraseña → bcrypt.compare()
4. Backend crea sesión → req.session.userId = user.id
5. Frontend recibe respuesta → Redirige a /dashboard
```

### **Protección de Rutas**

```
1. Request llega → isAuthenticated middleware
2. Middleware verifica → req.session.userId existe?
3. Middleware valida → Usuario existe en DB?
4. Si válido → Adjunta req.user y continúa
5. Si inválido → Retorna 401 Unauthorized
```

---

## 🚀 IMPLEMENTACIÓN FUTURA: OAuth

### **Paso 1: Instalar Dependencias**

```bash
npm install passport-google-oauth20 passport-github2
npm install --save-dev @types/passport-google-oauth20 @types/passport-github2
```

### **Paso 2: Configurar Variables de Entorno**

```bash
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# GitHub OAuth
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

### **Paso 3: Crear Rutas OAuth**

Crear `server/routes/oauth.routes.ts` con estrategias Passport.js:

```typescript
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";
import { oauthService } from "../services/oauthService";

// Google Strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  callbackURL: "/api/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  const user = await oauthService.handleOAuthCallback({
    provider: "google",
    providerId: profile.id,
    email: profile.emails[0].value,
    firstName: profile.name.givenName,
    lastName: profile.name.familyName,
    profileImageUrl: profile.photos[0]?.value,
  });
  done(null, user);
}));

// GitHub Strategy
passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID!,
  clientSecret: process.env.GITHUB_CLIENT_SECRET!,
  callbackURL: "/api/auth/github/callback"
}, async (accessToken, refreshToken, profile, done) => {
  const user = await oauthService.handleOAuthCallback({
    provider: "github",
    providerId: profile.id.toString(),
    email: profile.emails[0].value,
    firstName: profile.displayName?.split(' ')[0],
    lastName: profile.displayName?.split(' ').slice(1).join(' '),
    profileImageUrl: profile.photos[0]?.value,
  });
  done(null, user);
}));

// Routes
app.get("/api/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));
app.get("/api/auth/google/callback", passport.authenticate("google", {
  failureRedirect: "/auth/login",
  successRedirect: "/dashboard"
}));

app.get("/api/auth/github", passport.authenticate("github", { scope: ["user:email"] }));
app.get("/api/auth/github/callback", passport.authenticate("github", {
  failureRedirect: "/auth/login",
  successRedirect: "/dashboard"
}));
```

### **Paso 4: Habilitar Botones en Frontend**

En `client/src/pages/auth/login/page.tsx` y `register/page.tsx`:

```typescript
// Cambiar de:
<Button variant="outline" type="button" disabled>
  Google
</Button>

// A:
<Button 
  variant="outline" 
  type="button"
  onClick={() => window.location.href = "/api/auth/google"}
>
  Google
</Button>
```

---

## 🔒 SEGURIDAD

### **Implementado:**
- ✅ Contraseñas hasheadas con bcryptjs (10 rounds)
- ✅ Sesiones almacenadas en PostgreSQL (no en memoria)
- ✅ Cookies httpOnly y secure en producción
- ✅ Validación de entrada con Zod
- ✅ Protección CSRF con sameSite cookies

### **Recomendaciones Futuras:**
- Rate limiting en endpoints de auth
- Verificación de email (envío de códigos)
- Recuperación de contraseña
- 2FA (Two-Factor Authentication)

---

## 📊 COMPATIBILIDAD

### **Migración desde Replit Auth:**

El sistema está diseñado para ser compatible:
- Usuarios existentes de Replit Auth pueden migrarse agregando `authProvider: "replit"`
- El campo `providerId` puede almacenar el ID de Replit
- Las sesiones existentes seguirán funcionando hasta expirar

### **Usuarios Mixtos:**

El sistema soporta usuarios con diferentes proveedores:
- Email/Password → `authProvider: "email"`
- Google OAuth → `authProvider: "google"`
- GitHub OAuth → `authProvider: "github"`
- Replit (legacy) → `authProvider: "replit"`

---

## 🧪 TESTING

### **Endpoints a Probar:**

```bash
# Registro
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","firstName":"Test","lastName":"User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"test@example.com","password":"password123"}'

# Obtener usuario (con cookie)
curl http://localhost:5000/api/auth/user \
  -b cookies.txt

# Logout
curl -X POST http://localhost:5000/api/auth/logout \
  -b cookies.txt
```

---

## 📝 NOTAS

- El sistema está completamente funcional para Email/Password
- OAuth está arquitectónicamente preparado pero no implementado
- Los botones OAuth en frontend están deshabilitados hasta implementación
- La migración desde Replit Auth es posible pero requiere script de migración

---

**Última actualización:** 2025-01-08
