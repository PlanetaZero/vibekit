# 📋 VibeKit Business Edition - Información del Proyecto

## 1. NOMBRE/PROPÓSITO

**Nombre:** VibeKit Business Edition

**Propósito:** Plataforma "all-in-one" de monetización para la comunidad "Vibe Coding" con múltiples vías de ingresos.

**¿Qué hace la aplicación?**
- Centraliza recursos técnicos (guías, herramientas, snippets, enlaces útiles)
- Proporciona contenido educativo (cursos y tutoriales sobre Vibe Coding)
- Facilita la productividad (herramientas y plantillas listas para usar)
- Sincroniza favoritos entre dispositivos
- Genera ingresos a través de 6 vías de monetización:
  1. **Afiliación** - Enlaces de afiliados a servicios (Vercel, Supabase, etc.)
  2. **Venta de plantillas** - Marketplace con templates, UI kits, packs de prompts
  3. **Cursos digitales** - Cursos sobre "Vibe Coding" con diferentes niveles
  4. **Funciones premium** - Planes de suscripción (Free, Pro, Pro+ Business)
  5. **Marketplace** - Venta de productos digitales
  6. **Consultoría** - Servicios profesionales (creación de webs, apps, auditorías)

---

## 2. STACK TÉCNICO

### **Frontend:**
- **Framework:** React 19 (TypeScript)
- **Build Tool:** Vite 7
- **Routing:** Wouter 3
- **UI Components:** Radix UI (Accordion, Dialog, Tooltip, etc.)
- **Styling:** TailwindCSS 4
- **State Management:** 
  - TanStack React Query (server state)
  - Context API (app state)
- **Icons:** Lucide React
- **Animations:** Framer Motion
- **Forms:** React Hook Form + Zod validation

### **Backend:**
- **Runtime:** Node.js
- **Framework:** Express.js 4
- **Language:** TypeScript 5.6
- **HTTP Server:** Node.js `http` module
- **Session Management:** Express Session + Connect PG Simple
- **Authentication:** Replit Auth (OAuth/OpenID Connect) + Passport.js

### **Base de Datos:**
- **DBMS:** PostgreSQL (Neon Serverless)
- **ORM:** Drizzle ORM 0.39
- **Migrations:** Drizzle Kit
- **Validation:** Zod schemas

### **Otras Tecnologías:**
- **Deployment:** Replit (actualmente)
- **Package Manager:** npm
- **Type Checking:** TypeScript
- **Code Quality:** ESLint/Prettier (implícito)

---

## 3. ESTADO ACTUAL

**Estado:** ✅ **MVP funcional** (con funcionalidades desconectadas)

### **Lo que funciona:**
- ✅ Autenticación completa (Replit OAuth)
- ✅ Sistema de favoritos (backend + frontend sincronizado)
- ✅ UI completa (~242 archivos)
- ✅ Navegación entre páginas
- ✅ Diseño responsive y moderno
- ✅ Sistema de afiliación (recién implementado)

### **Lo que está desconectado:**
- ⚠️ Marketplace (UI lista, sin backend de pagos)
- ⚠️ Cursos (UI lista, sin sistema de lecciones/progreso)
- ⚠️ Guías (datos mock, sin contenido real)
- ⚠️ Tools (solo descripciones, sin funcionalidad)
- ⚠️ Snippets (datos mock, sin gestión)
- ⚠️ Dashboard (stats hardcodeadas)

### **Archivos clave:**
- `client/src/lib/data.ts` - Datos mock que necesitan migrar a DB
- `server/routes.ts` - Solo 3 endpoints (auth, favorites)
- `shared/schema.ts` - Solo 3 tablas (users, favorites, sessions)

---

## 4. PRINCIPAL DESAFÍO

**Desafío Principal:** 🔴 **Backend desconectado de la UI**

### **Problemas específicos:**

1. **Datos Mock vs Base de Datos**
   - La mayoría de datos están hardcodeados en `client/src/lib/data.ts`
   - Necesitan migrarse a PostgreSQL con modelos apropiados

2. **Endpoints Faltantes**
   - Solo existen 3 endpoints operativos
   - Faltan ~25 endpoints para hacer funcional toda la UI

3. **Sistema de Pagos**
   - Marketplace y cursos muestran precios pero no hay checkout
   - Falta integración con Stripe

4. **Gestión de Contenido**
   - No hay panel admin para gestionar contenido
   - Todo debe hacerse directamente en la DB o código

5. **Monetización Incompleta**
   - Solo afiliación está operativa
   - Marketplace, cursos, suscripciones no generan ingresos aún

### **Priorización de Desafíos:**

1. 🔥 **Alta:** Conectar Marketplace con Stripe (monetización directa)
2. 🔥 **Alta:** Sistema de suscripciones/roles (base para premium)
3. 🟡 **Media:** Migrar contenido a DB (guías, tools, snippets)
4. 🟡 **Media:** Sistema de cursos con progreso
5. 🟢 **Baja:** Panel admin (puede esperar)

---

## 5. OBJETIVO INMEDIATO (Próximos 7 días)

### **Sprint Actual: Sistema de Afiliación** ✅ COMPLETADO

- [x] Tablas de DB creadas
- [x] Endpoints implementados
- [x] UI conectada
- [x] Script de seed creado

### **Sprint Siguiente (Días 1-3): Migraciones y Seed**

**Objetivo:** Aplicar migraciones y poblar datos iniciales

- [ ] Ejecutar `npm run db:push` para crear tablas
- [ ] Ejecutar `npm run db:seed:affiliates` para migrar enlaces
- [ ] Verificar que el sistema de afiliación funciona end-to-end
- [ ] Probar tracking de clicks

**Resultado esperado:** Sistema de afiliación 100% operativo y generando datos de tracking

---

### **Sprint 2 (Días 4-7): Marketplace Básico**

**Objetivo:** Implementar checkout básico con Stripe

- [ ] Crear tablas `products` y `purchases`
- [ ] Integrar Stripe (configurar cuenta y keys)
- [ ] Implementar endpoints de checkout
- [ ] Crear webhook de Stripe para confirmar pagos
- [ ] Conectar UI de Marketplace con API
- [ ] Sistema de descargas básico

**Resultado esperado:** Usuarios pueden comprar templates y descargarlos

---

### **Métricas de Éxito (7 días):**

- ✅ Sistema de afiliación operativo con tracking
- ✅ Al menos 1 venta de producto completada end-to-end
- ✅ Dashboard muestra datos reales (no hardcodeados)
- ✅ Base de datos con al menos 3 tipos de contenido (afiliados, productos, guías)

---

## 📊 RESUMEN EJECUTIVO

| Aspecto | Estado | Prioridad |
|---------|--------|-----------|
| **UI/UX** | ✅ Completa | - |
| **Autenticación** | ✅ Funcional | - |
| **Favoritos** | ✅ Funcional | - |
| **Afiliación** | ✅ Implementado | 🔥 Alta |
| **Marketplace** | ⚠️ UI lista, sin backend | 🔥 Alta |
| **Cursos** | ⚠️ UI lista, sin backend | 🟡 Media |
| **Guías/Tools/Snippets** | ⚠️ Datos mock | 🟡 Media |
| **Suscripciones** | ❌ No implementado | 🔥 Alta |
| **Panel Admin** | ❌ No existe | 🟢 Baja |

---

## 🎯 ROADMAP GENERAL

### **Fase 1: Monetización Core (Semanas 1-2)**
- Sistema de afiliación ✅
- Marketplace con Stripe
- Sistema de suscripciones

### **Fase 2: Contenido (Semanas 3-4)**
- Migrar guías a DB
- Sistema de cursos completo
- Tools funcionales

### **Fase 3: Optimización (Semanas 5-6)**
- Dashboard con stats reales
- Panel admin básico
- Mejoras de UX

---

**Última actualización:** 2025-01-02  
**Versión del proyecto:** MVP v0.2

