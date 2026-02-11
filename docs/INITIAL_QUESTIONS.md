# ❓ PREGUNTAS INICIALES - Plan de Implementación

**Fecha:** 2025-01-02  
**Objetivo:** Definir el plan preciso de implementación basado en el estado actual

---

## 📊 ESTADO ACTUAL IDENTIFICADO

### ✅ **Lo que ya existe:**

1. **Schema (`shared/schema.ts`):**
   - ✅ Tablas: `users`, `favorites`, `sessions`
   - ✅ Tablas de afiliados: `affiliateLinks`, `affiliateClicks`
   - ✅ Relaciones y schemas Zod configurados

2. **Backend:**
   - ✅ Storage methods para afiliados implementados
   - ✅ Rutas de afiliados en `server/routes/affiliate.routes.ts`
   - ✅ Script de seed para afiliados existe

3. **Frontend:**
   - ✅ UI completa de Marketplace (`client/src/pages/marketplace/page.tsx`)
   - ✅ Componente `TemplateCard` funcional
   - ✅ Datos mock en `client/src/lib/data.ts` (3 templates)

4. **Configuración:**
   - ✅ Drizzle config (`drizzle.config.ts`) - usa `db:push` (no migraciones)
   - ✅ Scripts: `db:push`, `db:seed:affiliates`

---

## ❓ PREGUNTAS CRÍTICAS

### **1. MIGRACIONES Y BASE DE DATOS**

#### **Pregunta 1.1: Estado de Migraciones**
- [ ] ¿Ya ejecutaste `npm run db:push` para crear las tablas de afiliados?
- [ ] ¿Las tablas `affiliateLinks` y `affiliateClicks` existen en tu DB?
- [ ] ¿Ejecutaste el seed de afiliados (`npm run db:seed:affiliates`)?

**Si NO has ejecutado las migraciones:**
- Necesitamos hacerlo antes de continuar
- Verificar que `DATABASE_URL` está configurada en `.env`

#### **Pregunta 1.2: Preferencia de Migraciones**
- ¿Prefieres usar `drizzle-kit push` (actual) o generar migraciones SQL?
- ¿Tienes acceso a la base de datos para verificar manualmente?

---

### **2. UI EXISTENTE - MARKETPLACE**

#### **Estado Actual Identificado:**

**Archivo:** `client/src/pages/marketplace/page.tsx`
```typescript
// Usa datos mock de data.ts
import { templates } from '@/lib/data';

// Muestra 3 templates hardcodeados
{templates.map(tpl => (
  <TemplateCard key={tpl.id} template={tpl} />
))}
```

**Componente:** `client/src/components/ui/TemplateCard.tsx`
- ✅ Muestra precio, título, descripción, tags
- ✅ Botón "Buy Now" (no funcional)
- ✅ FavoriteButton integrado
- ❌ Sin lógica de compra

#### **Pregunta 2.1: Estructura de Componentes**
- ¿Quieres mantener `TemplateCard` como está o crear componentes específicos de Marketplace?
- ¿Necesitas un componente de checkout separado o integrado en el card?

#### **Pregunta 2.2: Funcionalidad UI**
- ¿El botón "Buy Now" debe abrir un modal de checkout o redirigir a una página?
- ¿Necesitas carrito de compras o compra directa (one-click)?

---

### **3. CONFIGURACIÓN - STRIPE**

#### **Pregunta 3.1: Cuenta Stripe**
- [ ] ¿Tienes cuenta de Stripe creada?
- [ ] ¿Tienes las API keys (test y/o production)?
- [ ] ¿Prefieres empezar con modo test?

**Si NO tienes cuenta:**
- Necesitamos crear una cuenta de Stripe (gratis)
- Obtener las API keys de test
- Configurar webhooks

#### **Pregunta 3.2: Variables de Entorno**
- ¿Tienes archivo `.env` configurado?
- ¿Qué variables tienes actualmente?
- ¿Dónde quieres guardar las keys de Stripe?

**Variables necesarias:**
```env
DATABASE_URL=...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_... (para producción)
```

#### **Pregunta 3.3: Integración Stripe**
- ¿Prefieres Stripe Checkout (redirección) o Stripe Elements (embedded)?
- **Checkout:** Más simple, redirige a Stripe
- **Elements:** Más control, checkout en tu sitio

---

### **4. PRIORIDADES Y SPRINTS**

#### **Pregunta 4.1: Orden de Implementación**

**Opción A: Migraciones Primero (Recomendado)**
```
Sprint 1 (Días 1-2): Migraciones y Seed
├── Verificar tablas de afiliados
├── Crear tablas de productos y compras
├── Seed de datos iniciales
└── Verificar que todo funciona

Sprint 2 (Días 3-5): Marketplace con Stripe
├── Integrar Stripe
├── Endpoints de checkout
├── Conectar UI
└── Testing end-to-end
```

**Opción B: Marketplace Directo**
```
Sprint 1 (Días 1-3): Marketplace Backend
├── Crear tablas necesarias
├── Integrar Stripe
└── Endpoints básicos

Sprint 2 (Días 4-5): Conectar UI
├── Actualizar componentes
├── Flujo de checkout
└── Testing
```

**¿Cuál prefieres?** (Recomiendo Opción A para evitar problemas)

#### **Pregunta 4.2: Alcance Inicial**
- ¿Quieres implementar TODO el marketplace o empezar con MVP mínimo?
- **MVP:** Listar productos + compra simple (sin carrito)
- **Completo:** Carrito, múltiples productos, descuentos, etc.

#### **Pregunta 4.3: Sistema de Suscripciones**
- ¿Quieres implementar suscripciones AHORA o después del marketplace?
- Si es después, ¿cuándo? (Sprint 3, 4, etc.)

---

### **5. DETALLES TÉCNICOS**

#### **Pregunta 5.1: Gestión de Archivos**
- ¿Dónde guardarás los archivos de productos (templates)?
  - Opción A: S3/Cloud Storage (recomendado para producción)
  - Opción B: Sistema de archivos local (para desarrollo)
  - Opción C: URLs externas (GitHub releases, etc.)

#### **Pregunta 5.2: Descargas**
- ¿Cómo quieres manejar las descargas?
  - Links directos (más simple)
  - URLs temporales con expiración (más seguro)
  - Verificación de ownership en cada descarga

#### **Pregunta 5.3: Testing**
- ¿Quieres tests automatizados?
- ¿Prefieres empezar sin tests y agregarlos después?

---

## 🎯 RECOMENDACIÓN BASADA EN ESTADO ACTUAL

### **Plan Sugerido (Basado en lo que veo):**

#### **FASE 1: Preparación (Hoy)**
1. ✅ Verificar migraciones de afiliados (si no están aplicadas)
2. ✅ Crear tablas de productos y compras
3. ✅ Configurar Stripe (crear cuenta si no existe)

#### **FASE 2: Marketplace Backend (Días 1-3)**
1. ✅ Crear endpoints de productos
2. ✅ Integrar Stripe Checkout
3. ✅ Webhook de Stripe
4. ✅ Sistema de descargas básico

#### **FASE 3: Marketplace Frontend (Días 4-5)**
1. ✅ Conectar UI con API
2. ✅ Flujo de checkout completo
3. ✅ Página de "Mis Compras"
4. ✅ Testing end-to-end

---

## 📋 CHECKLIST PRE-IMPLEMENTACIÓN

Antes de empezar, necesito confirmar:

- [ ] **Migraciones:** ¿Tablas de afiliados ya creadas?
- [ ] **Stripe:** ¿Cuenta creada y keys disponibles?
- [ ] **Variables:** ¿`.env` configurado?
- [ ] **Prioridad:** ¿Marketplace primero o migraciones?
- [ ] **Alcance:** ¿MVP o completo?
- [ ] **Archivos:** ¿Dónde guardar productos?

---

## 🚀 SIGUIENTE PASO

**Por favor responde estas preguntas para crear el plan preciso:**

1. **Estado de migraciones:** ¿Ya ejecutaste `db:push` para afiliados?
2. **Stripe:** ¿Tienes cuenta y keys?
3. **Prioridad:** ¿Empezamos con migraciones o marketplace directo?
4. **Alcance:** ¿MVP mínimo o funcionalidad completa?

**Una vez que respondas, crearé:**
- ✅ Plan de implementación detallado
- ✅ Código específico para tu caso
- ✅ Checklist paso a paso
- ✅ Scripts de setup necesarios

---

**¿Listo para responder?** 🎯

