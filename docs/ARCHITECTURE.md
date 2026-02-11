# 🏗️ VibeKit Business Edition - Arquitectura Técnica Completa

**Versión:** 1.0  
**Fecha:** 2025-01-02  
**Rol:** CTO/Arquitecto Lead

---

## 📋 TABLA DE CONTENIDOS

1. [FASE 2: Priorización MVP](#fase-2-priorización-mvp)
2. [FASE 3: Arquitectura por Módulos](#fase-3-arquitectura-por-módulos)
3. [Esquemas de Base de Datos](#esquemas-de-base-de-datos)
4. [Estructura de Código](#estructura-de-código)
5. [Roadmap de Implementación](#roadmap-de-implementación)

---

## FASE 2: PRIORIZACIÓN MVP

### 🎯 Justificación del Orden de Implementación

#### **1. Autenticación + Roles (Free/Pro/Pro+ Business)** ⭐ PRIORIDAD CRÍTICA

**¿Por qué primero?**
- **Base de todo:** Sin roles, no puedes gating de contenido ni monetización
- **Bloqueador:** Todas las demás features dependen de saber qué plan tiene el usuario
- **ROI técnico:** Alto - habilita todas las demás funcionalidades
- **Complejidad:** Media (2-3 días)

**Dependencias:**
- ✅ Auth ya existe (Replit OAuth)
- ❌ Roles/Planes NO existen
- ❌ Gating middleware NO existe

**Impacto en negocio:**
- Permite empezar a cobrar inmediatamente
- Base para diferenciar contenido free vs premium

---

#### **2. Sistema de Afiliación** ⭐ PRIORIDAD ALTA

**¿Por qué segundo?**
- **Quick Win:** Implementación rápida (1-2 días)
- **Monetización pasiva:** Genera ingresos sin interacción del usuario
- **Bajo riesgo:** No afecta funcionalidad core
- **ROI técnico:** Alto - bajo esfuerzo, alto impacto

**Dependencias:**
- ✅ Enlaces ya existen en `data.ts`
- ❌ Tracking de clicks NO existe
- ❌ Dashboard de comisiones NO existe

**Impacto en negocio:**
- Ingresos inmediatos desde día 1
- Métricas claras de qué servicios generan más comisiones

---

#### **3. Marketplace Básico** ⭐ PRIORIDAD ALTA

**¿Por qué tercero?**
- **Monetización directa:** Venta de productos digitales
- **Complejidad media:** Requiere Stripe + gestión de archivos
- **ROI técnico:** Alto - genera ingresos recurrentes
- **Bloqueador:** Necesita roles (Fase 1) para acceso premium

**Dependencias:**
- ✅ UI existe
- ❌ Stripe integration NO existe
- ❌ Sistema de descargas NO existe
- ❌ Gestión de productos NO existe

**Impacto en negocio:**
- Ingresos directos por venta de templates
- Escalable (más productos = más ingresos)

---

#### **4. Cursos Digitales** ⭐ PRIORIDAD MEDIA

**¿Por qué cuarto?**
- **Complejidad alta:** Requiere sistema de progreso, lecciones, videos
- **ROI técnico:** Medio-Alto - requiere más desarrollo
- **Depende de:** Roles (Fase 1) para acceso premium

**Dependencias:**
- ✅ UI existe
- ❌ Sistema de lecciones NO existe
- ❌ Progreso de usuario NO existe
- ❌ Gestión de contenido NO existe

**Impacto en negocio:**
- Ingresos por cursos individuales
- Puede ser contenido premium (requiere plan Pro+)

---

#### **5. Funciones Premium** ⭐ PRIORIDAD MEDIA

**¿Por qué quinto?**
- **Depende de:** Roles (Fase 1) ya implementado
- **ROI técnico:** Medio - mejora conversión pero no genera ingresos directos
- **Complejidad:** Baja - solo middleware de gating

**Dependencias:**
- ✅ Roles (Fase 1)
- ❌ Gating middleware NO existe
- ❌ Upgrade flows NO existen

**Impacto en negocio:**
- Mejora conversión free → paid
- Diferencia claramente planes

---

#### **6. Consultoría Booking** ⭐ PRIORIDAD BAJA

**¿Por qué último?**
- **Complejidad muy alta:** Calendario, pagos, gestión de sesiones
- **ROI técnico:** Bajo - requiere mucho desarrollo para pocos usuarios iniciales
- **Puede ser manual:** Inicialmente puedes gestionar consultorías manualmente

**Dependencias:**
- ✅ UI existe
- ❌ Sistema de calendario NO existe
- ❌ Booking NO existe
- ❌ Gestión de sesiones NO existe

**Impacto en negocio:**
- Ingresos por consultoría (pero bajo volumen inicial)
- Puede esperar hasta tener usuarios base

---

## FASE 3: ARQUITECTURA POR MÓDULOS

---

## 📦 MÓDULO 1: AUTENTICACIÓN + ROLES

### **Esquema de Base de Datos**

```typescript
// shared/schema.ts - Agregar estas tablas

export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey(), // "free", "pro", "business"
  name: varchar("name").notNull(),
  price: integer("price_monthly").notNull(), // en centavos
  features: jsonb("features").notNull(), // array de strings
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  planId: varchar("plan_id").notNull().references(() => subscriptionPlans.id),
  status: varchar("status").notNull().default("active"), // active, cancelled, expired
  stripeSubscriptionId: varchar("stripe_subscription_id"), // null para free
  stripeCustomerId: varchar("stripe_customer_id"), // null para free
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_subscription_user").on(table.userId),
  index("IDX_subscription_stripe").on(table.stripeSubscriptionId),
]);

// Actualizar tabla users
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user"), // user, admin
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

### **Estructura de Código**

```
server/
├── middleware/
│   ├── auth.ts              # Middleware de autenticación mejorado
│   ├── subscription.ts      # Middleware de verificación de plan
│   └── roles.ts              # Middleware de roles (admin/user)
├── services/
│   ├── subscriptionService.ts  # Lógica de negocio de suscripciones
│   └── stripeService.ts        # Integración con Stripe (futuro)
└── routes/
    ├── auth.routes.ts        # Rutas de autenticación (ya existe, mejorar)
    └── subscription.routes.ts # Nuevas rutas de suscripción
```

### **Endpoints Necesarios**

```typescript
// GET /api/auth/user
// Mejorar: incluir información de suscripción
Response: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  subscription: {
    planId: "free" | "pro" | "business";
    status: "active" | "cancelled" | "expired";
    currentPeriodEnd: Date | null;
  };
}

// GET /api/subscription/plans
// Listar todos los planes disponibles
Response: SubscriptionPlan[]

// GET /api/subscription/current
// Obtener suscripción actual del usuario
Response: Subscription

// POST /api/subscription/upgrade
// Upgrade de plan (crear checkout session de Stripe)
Body: { planId: "pro" | "business" }
Response: { checkoutUrl: string }

// POST /api/subscription/cancel
// Cancelar suscripción (marcar cancelAtPeriodEnd = true)
Response: { success: boolean }
```

### **Middleware de Gating**

```typescript
// server/middleware/subscription.ts

export function requirePlan(allowedPlans: string[]) {
  return async (req: any, res: Response, next: NextFunction) => {
    const userId = req.user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const subscription = await storage.getCurrentSubscription(userId);
    const userPlan = subscription?.planId || "free";

    if (!allowedPlans.includes(userPlan)) {
      return res.status(403).json({ 
        message: "Upgrade required",
        requiredPlan: allowedPlans[0],
        currentPlan: userPlan
      });
    }

    req.userPlan = userPlan;
    next();
  };
}

// Uso en rutas:
app.get('/api/premium/content', 
  isAuthenticated, 
  requirePlan(['pro', 'business']), 
  handler
);
```

### **Storage Methods**

```typescript
// server/storage.ts - Agregar métodos

async getCurrentSubscription(userId: string): Promise<Subscription | null>
async createSubscription(data: InsertSubscription): Promise<Subscription>
async updateSubscription(id: string, data: Partial<Subscription>): Promise<Subscription>
async cancelSubscription(userId: string): Promise<void>
async getSubscriptionPlans(): Promise<SubscriptionPlan[]>
```

---

## 📦 MÓDULO 2: SISTEMA DE AFILIACIÓN

### **Esquema de Base de Datos**

```typescript
export const affiliateLinks = pgTable("affiliate_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  url: varchar("url").notNull(),
  affiliateUrl: varchar("affiliate_url").notNull(), // URL con tracking
  category: varchar("category").notNull(),
  description: text("description"),
  emoji: varchar("emoji"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const affiliateClicks = pgTable("affiliate_clicks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  linkId: varchar("link_id").notNull().references(() => affiliateLinks.id),
  userId: varchar("user_id").references(() => users.id), // nullable (puede ser anónimo)
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  referer: text("referer"),
  clickedAt: timestamp("clicked_at").defaultNow(),
}, (table) => [
  index("IDX_affiliate_clicks_link").on(table.linkId),
  index("IDX_affiliate_clicks_user").on(table.userId),
  index("IDX_affiliate_clicks_date").on(table.clickedAt),
]);
```

### **Estructura de Código**

```
server/
├── routes/
│   └── affiliate.routes.ts   # Rutas de afiliados
├── services/
│   └── affiliateService.ts    # Lógica de tracking y estadísticas
└── utils/
    └── tracking.ts            # Utilidades de tracking
```

### **Endpoints Necesarios**

```typescript
// GET /api/affiliates
// Listar todos los enlaces de afiliados
Response: AffiliateLink[]

// GET /api/affiliates/:id/click
// Registrar click y redirigir (público, no requiere auth)
Query: { redirect: boolean } // si true, redirige; si false, solo registra
Response: { url: string } | Redirect

// GET /api/affiliates/stats
// Estadísticas de clicks (solo admin o usuario autenticado viendo sus propios clicks)
Query: { linkId?: string, startDate?: string, endDate?: string }
Response: {
  totalClicks: number;
  clicksByLink: Array<{ linkId: string, count: number }>;
  clicksByDate: Array<{ date: string, count: number }>;
}
```

### **Flujo de Tracking**

```typescript
// Cuando usuario hace click en enlace de afiliado:
// 1. Frontend llama: GET /api/affiliates/:id/click?redirect=true
// 2. Backend registra click en affiliate_clicks
// 3. Backend redirige a affiliateUrl con parámetros de tracking
// 4. Frontend puede mostrar toast: "Redirigiendo a [nombre]..."

// Ejemplo de affiliateUrl:
// "https://vercel.com/?ref=vibekit&utm_source=vibekit&utm_medium=affiliate"
```

---

## 📦 MÓDULO 3: MARKETPLACE BÁSICO

### **Esquema de Base de Datos**

```typescript
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // en centavos
  category: varchar("category").notNull(), // template, ui-kit, prompt-pack, mini-app
  tags: jsonb("tags").notNull(), // array de strings
  imageUrl: varchar("image_url"),
  downloadUrl: varchar("download_url"), // URL del archivo (S3, CDN, etc.)
  fileSize: integer("file_size"), // en bytes
  requiredPlan: varchar("required_plan").default("free"), // free, pro, business
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_products_category").on(table.category),
  index("IDX_products_required_plan").on(table.requiredPlan),
]);

export const purchases = pgTable("purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  productId: varchar("product_id").notNull().references(() => products.id),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  amount: integer("amount").notNull(), // en centavos
  status: varchar("status").notNull().default("pending"), // pending, completed, failed, refunded
  purchasedAt: timestamp("purchased_at").defaultNow(),
}, (table) => [
  index("IDX_purchases_user").on(table.userId),
  index("IDX_purchases_product").on(table.productId),
  index("IDX_purchases_stripe").on(table.stripePaymentIntentId),
]);
```

### **Estructura de Código**

```
server/
├── routes/
│   └── marketplace.routes.ts  # Rutas del marketplace
├── services/
│   ├── productService.ts      # Lógica de productos
│   ├── purchaseService.ts     # Lógica de compras
│   └── stripeService.ts       # Integración con Stripe
└── webhooks/
    └── stripe.webhook.ts      # Webhooks de Stripe
```

### **Endpoints Necesarios**

```typescript
// GET /api/marketplace/products
// Listar productos (con filtros)
Query: { category?: string, plan?: string, search?: string }
Response: Product[]

// GET /api/marketplace/products/:id
// Detalle de producto
Response: Product

// POST /api/marketplace/products/:id/purchase
// Crear intención de compra (crear PaymentIntent en Stripe)
Body: {}
Response: { 
  clientSecret: string; // para Stripe Elements
  amount: number;
}

// GET /api/marketplace/purchases
// Listar compras del usuario
Response: Purchase[]

// GET /api/marketplace/purchases/:id/download
// Descargar producto comprado (verificar ownership)
Response: { downloadUrl: string, expiresIn: number }

// POST /api/marketplace/webhooks/stripe
// Webhook de Stripe para confirmar pagos
Body: StripeEvent
```

### **Flujo de Compra**

```typescript
// 1. Usuario selecciona producto
// 2. Frontend llama: POST /api/marketplace/products/:id/purchase
// 3. Backend verifica:
//    - Usuario autenticado
//    - Plan requerido (si aplica)
//    - Producto existe y está activo
// 4. Backend crea PaymentIntent en Stripe
// 5. Frontend muestra checkout de Stripe
// 6. Usuario completa pago
// 7. Stripe webhook confirma pago → Backend crea Purchase
// 8. Usuario puede descargar producto
```

---

## 📦 MÓDULO 4: CURSOS DIGITALES

### **Esquema de Base de Datos**

```typescript
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  level: varchar("level").notNull(), // beginner, mid, pro
  language: varchar("language").notNull(), // "Vibe Coding", "React", etc.
  price: integer("price").notNull(), // en centavos, 0 = incluido en plan
  thumbnailUrl: varchar("thumbnail_url"),
  requiredPlan: varchar("required_plan").default("free"), // free, pro, business
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description"),
  content: text("content").notNull(), // Markdown o HTML
  videoUrl: varchar("video_url"), // URL del video (YouTube, Vimeo, etc.)
  order: integer("order").notNull(),
  duration: integer("duration"), // en segundos
  isFree: boolean("is_free").default(false), // si true, accesible sin comprar curso
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("IDX_lessons_course").on(table.courseId),
]);

export const courseProgress = pgTable("course_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  lessonId: varchar("lesson_id").references(() => lessons.id),
  completed: boolean("completed").default(false),
  progress: integer("progress").default(0), // 0-100
  lastAccessedAt: timestamp("last_accessed_at").defaultNow(),
  completedAt: timestamp("completed_at"),
}, (table) => [
  index("IDX_course_progress_user_course").on(table.userId, table.courseId),
  index("IDX_course_progress_lesson").on(table.lessonId),
]);
```

### **Endpoints Necesarios**

```typescript
// GET /api/courses
// Listar cursos
Query: { level?: string, language?: string, plan?: string }
Response: Course[]

// GET /api/courses/:id
// Detalle de curso con lecciones
Response: Course & { lessons: Lesson[] }

// GET /api/courses/:id/progress
// Progreso del usuario en el curso
Response: {
  courseId: string;
  completedLessons: number;
  totalLessons: number;
  progress: number; // 0-100
  currentLesson: Lesson | null;
}

// POST /api/courses/:id/lessons/:lessonId/complete
// Marcar lección como completada
Response: { success: boolean }

// GET /api/courses/:id/lessons/:lessonId
// Obtener contenido de lección (verificar acceso)
Response: Lesson
```

---

## 📦 MÓDULO 5: FUNCIONES PREMIUM

### **Middleware de Gating**

```typescript
// server/middleware/subscription.ts (ya definido en Módulo 1)

// Ejemplo de uso en diferentes rutas:

// Contenido solo para Pro+
app.get('/api/premium/templates', 
  isAuthenticated, 
  requirePlan(['pro', 'business']), 
  handler
);

// Herramientas avanzadas solo para Business
app.get('/api/premium/tools/advanced', 
  isAuthenticated, 
  requirePlan(['business']), 
  handler
);
```

### **Frontend: Upgrade Flows**

```typescript
// client/src/components/upgrade/
├── UpgradeBanner.tsx      # Banner promocional
├── UpgradeModal.tsx       # Modal de upgrade
└── PlanComparison.tsx     # Comparación de planes

// Flujo:
// 1. Usuario intenta acceder a contenido premium
// 2. Frontend muestra modal de upgrade
// 3. Usuario selecciona plan
// 4. Frontend llama: POST /api/subscription/upgrade
// 5. Redirige a Stripe Checkout
// 6. Después de pago, redirige de vuelta con success=true
```

---

## 📦 MÓDULO 6: CONSULTORÍA BOOKING

### **Esquema de Base de Datos**

```typescript
export const consultationServices = pgTable("consultation_services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description").notNull(),
  duration: integer("duration").notNull(), // en minutos
  price: integer("price").notNull(), // en centavos
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const consultationBookings = pgTable("consultation_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  serviceId: varchar("service_id").notNull().references(() => consultationServices.id),
  scheduledAt: timestamp("scheduled_at").notNull(),
  status: varchar("status").notNull().default("pending"), // pending, confirmed, completed, cancelled
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  meetingLink: varchar("meeting_link"), // Zoom, Google Meet, etc.
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("IDX_bookings_user").on(table.userId),
  index("IDX_bookings_service").on(table.serviceId),
  index("IDX_bookings_scheduled").on(table.scheduledAt),
]);
```

### **Endpoints Necesarios**

```typescript
// GET /api/consultation/services
// Listar servicios disponibles
Response: ConsultationService[]

// GET /api/consultation/availability
// Obtener horarios disponibles
Query: { date: string, serviceId: string }
Response: { availableSlots: string[] } // ["2025-01-15T10:00:00Z", ...]

// POST /api/consultation/bookings
// Crear reserva
Body: { serviceId: string, scheduledAt: string }
Response: { 
  bookingId: string;
  checkoutUrl: string; // Stripe Checkout
}

// GET /api/consultation/bookings
// Listar reservas del usuario
Response: ConsultationBooking[]

// POST /api/consultation/bookings/:id/cancel
// Cancelar reserva
Response: { success: boolean }
```

---

## 🗄️ ESQUEMAS DE BASE DE DATOS COMPLETOS

### **Migración Inicial**

```typescript
// shared/schema.ts - Estructura completa

// Tablas existentes (ya implementadas):
- sessions
- users (actualizar: agregar campo 'role')
- favorites

// Nuevas tablas a crear:
- subscription_plans
- subscriptions
- affiliate_links
- affiliate_clicks
- products
- purchases
- courses
- lessons
- course_progress
- consultation_services
- consultation_bookings
```

### **Relaciones**

```typescript
// users → subscriptions (1:1)
// users → purchases (1:many)
// users → course_progress (1:many)
// users → consultation_bookings (1:many)
// products → purchases (1:many)
// courses → lessons (1:many)
// courses → course_progress (1:many)
// affiliate_links → affiliate_clicks (1:many)
```

---

## 📁 ESTRUCTURA DE CÓDIGO COMPLETA

```
VibeKit/
├── server/
│   ├── db.ts                    # Configuración DB (existente)
│   ├── index.ts                 # Entry point (existente)
│   ├── storage.ts               # Storage layer (expandir)
│   ├── middleware/
│   │   ├── auth.ts              # Autenticación mejorada
│   │   ├── subscription.ts     # Gating por plan
│   │   └── roles.ts             # Gating por rol
│   ├── services/
│   │   ├── subscriptionService.ts
│   │   ├── affiliateService.ts
│   │   ├── productService.ts
│   │   ├── purchaseService.ts
│   │   ├── courseService.ts
│   │   ├── consultationService.ts
│   │   └── stripeService.ts
│   ├── routes/
│   │   ├── auth.routes.ts       # Mejorar existente
│   │   ├── subscription.routes.ts
│   │   ├── affiliate.routes.ts
│   │   ├── marketplace.routes.ts
│   │   ├── courses.routes.ts
│   │   └── consultation.routes.ts
│   └── webhooks/
│       └── stripe.webhook.ts
├── shared/
│   └── schema.ts                # Expandir con nuevas tablas
└── client/
    └── src/
        ├── hooks/
        │   ├── useSubscription.ts
        │   ├── useProducts.ts
        │   └── useCourses.ts
        └── components/
            └── upgrade/
                ├── UpgradeBanner.tsx
                └── UpgradeModal.tsx
```

---

## 🗺️ ROADMAP DE IMPLEMENTACIÓN

### **Sprint 1 (Semana 1): Autenticación + Roles**
- [ ] Crear tablas `subscription_plans` y `subscriptions`
- [ ] Seed de planes iniciales (free, pro, business)
- [ ] Middleware `requirePlan()`
- [ ] Endpoints de suscripción
- [ ] Actualizar `/api/auth/user` para incluir plan
- [ ] Frontend: mostrar plan actual en UI

### **Sprint 2 (Semana 2): Sistema de Afiliación**
- [ ] Crear tablas `affiliate_links` y `affiliate_clicks`
- [ ] Migrar enlaces de `data.ts` a DB
- [ ] Endpoint de tracking de clicks
- [ ] Dashboard básico de estadísticas
- [ ] Frontend: componente de enlaces con tracking

### **Sprint 3 (Semana 3-4): Marketplace Básico**
- [ ] Integrar Stripe (configurar cuenta)
- [ ] Crear tablas `products` y `purchases`
- [ ] Endpoints de productos y compras
- [ ] Webhook de Stripe
- [ ] Sistema de descargas (S3 o similar)
- [ ] Frontend: checkout flow completo

### **Sprint 4 (Semana 5-6): Cursos Digitales**
- [ ] Crear tablas `courses`, `lessons`, `course_progress`
- [ ] Endpoints de cursos y progreso
- [ ] Sistema de contenido (Markdown renderer)
- [ ] Frontend: player de cursos

### **Sprint 5 (Semana 7): Funciones Premium**
- [ ] Gating en todas las rutas necesarias
- [ ] Upgrade flows en frontend
- [ ] Modales y banners de upgrade
- [ ] Testing de flujos completos

### **Sprint 6 (Semana 8+): Consultoría Booking**
- [ ] Crear tablas de consultoría
- [ ] Integración con calendario (Cal.com o similar)
- [ ] Sistema de pagos para consultorías
- [ ] Frontend: booking flow

---

## 🔒 CONSIDERACIONES DE SEGURIDAD

1. **Validación de ownership:** Verificar que usuario puede descargar producto comprado
2. **Rate limiting:** En endpoints de tracking y compras
3. **Sanitización:** En contenido de cursos y productos (XSS)
4. **Webhooks:** Verificar firma de Stripe en webhooks
5. **CORS:** Configurar correctamente para producción

---

## 📊 MÉTRICAS Y MONITOREO

1. **Analytics de conversión:** Free → Pro → Business
2. **Tracking de afiliados:** Clicks y conversiones
3. **Ventas:** Revenue por producto/categoría
4. **Engagement:** Progreso en cursos, uso de herramientas

---

**Fin del documento de arquitectura**

