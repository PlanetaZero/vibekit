# 🔍 REVISIÓN COMPLETA - VibeKit Business Edition

**Fecha:** 2025-01-08  
**Objetivo:** Identificar faltantes específicos del proyecto

---

## 📋 TABLA DE CONTENIDOS

1. [Base de Datos](#1-base-de-datos)
2. [Backend - Storage](#2-backend---storage)
3. [Backend - Routes](#3-backend---routes)
4. [Backend - Middleware](#4-backend---middleware)
5. [Backend - Services](#5-backend---services)
6. [Frontend - Hooks](#6-frontend---hooks)
7. [Frontend - Componentes](#7-frontend---componentes)
8. [Frontend - Páginas](#8-frontend---páginas)
9. [Configuración](#9-configuración)
10. [Scripts](#10-scripts)
11. [Integraciones](#11-integraciones)

---

## 1. BASE DE DATOS

### ✅ Tablas Existentes (8)
- `sessions`, `users`, `favorites`
- `affiliate_links`, `affiliate_clicks`, `affiliate_conversions`
- `products`, `purchases`

### ❌ Tablas Faltantes

#### 1.1. Suscripciones 🔥 ALTA
```typescript
// shared/schema.ts

export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey(),
  name: varchar("name").notNull(),
  price: integer("price_monthly").notNull(),
  features: jsonb("features").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  planId: varchar("plan_id").notNull().references(() => subscriptionPlans.id),
  status: varchar("status").notNull().default("active"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  stripeCustomerId: varchar("stripe_customer_id"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_subscription_user").on(table.userId),
  index("IDX_subscription_stripe").on(table.stripeSubscriptionId),
]);
```

**Nota:** `users` ya tiene `role`. Falta relación con `subscriptions`.

---

#### 1.2. Cursos 🔥 ALTA
```typescript
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  level: varchar("level").notNull(),
  language: varchar("language").notNull(),
  price: integer("price").notNull(),
  thumbnailUrl: varchar("thumbnail_url"),
  requiredPlan: varchar("required_plan").default("free"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_courses_level").on(table.level),
  index("IDX_courses_language").on(table.language),
]);

export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  title: varchar("title").notNull(),
  description: text("description"),
  content: text("content").notNull(),
  videoUrl: varchar("video_url"),
  order: integer("order").notNull(),
  duration: integer("duration"),
  isFree: boolean("is_free").default(false),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("IDX_lessons_course").on(table.courseId),
  index("IDX_lessons_order").on(table.courseId, table.order),
]);

export const courseProgress = pgTable("course_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  lessonId: varchar("lesson_id").references(() => lessons.id),
  completed: boolean("completed").default(false),
  progress: integer("progress").default(0),
  lastAccessedAt: timestamp("last_accessed_at").defaultNow(),
  completedAt: timestamp("completed_at"),
}, (table) => [
  index("IDX_course_progress_user_course").on(table.userId, table.courseId),
  index("IDX_course_progress_lesson").on(table.lessonId),
]);
```

---

#### 1.3. Guías 🟡 MEDIA
```typescript
export const guides = pgTable("guides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  content: text("content").notNull(),
  readTime: integer("read_time"),
  category: varchar("category"),
  tags: jsonb("tags"),
  isPublished: boolean("is_published").default(false),
  requiredPlan: varchar("required_plan").default("free"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_guides_category").on(table.category),
  index("IDX_guides_published").on(table.isPublished),
]);
```

---

#### 1.4. Tools 🟡 BAJA
```typescript
export const tools = pgTable("tools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  category: varchar("category").notNull(),
  emoji: varchar("emoji"),
  endpoint: varchar("endpoint"),
  isActive: boolean("is_active").default(true),
  requiredPlan: varchar("required_plan").default("free"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_tools_category").on(table.category),
]);
```

---

#### 1.5. Snippets 🟡 BAJA
```typescript
export const snippets = pgTable("snippets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  language: varchar("language").notNull(),
  code: text("code").notNull(),
  description: text("description"),
  tags: jsonb("tags"),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_snippets_language").on(table.language),
]);
```

---

#### 1.6. Consultoría 🟢 BAJA
```typescript
export const consultationServices = pgTable("consultation_services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description").notNull(),
  duration: integer("duration").notNull(),
  price: integer("price").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const consultationBookings = pgTable("consultation_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  serviceId: varchar("service_id").notNull().references(() => consultationServices.id),
  scheduledAt: timestamp("scheduled_at").notNull(),
  status: varchar("status").notNull().default("pending"),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  meetingLink: varchar("meeting_link"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("IDX_bookings_user").on(table.userId),
  index("IDX_bookings_service").on(table.serviceId),
  index("IDX_bookings_scheduled").on(table.scheduledAt),
]);
```

---

## 2. BACKEND - STORAGE

### ✅ Métodos Existentes
- User operations
- Favorites operations
- Affiliate operations
- Marketplace operations

### ❌ Métodos Faltantes

#### 2.1. Suscripciones 🔥 ALTA
```typescript
// server/storage.ts

async getCurrentSubscription(userId: string): Promise<Subscription | null>
async createSubscription(data: InsertSubscription): Promise<Subscription>
async updateSubscription(id: string, data: Partial<Subscription>): Promise<Subscription>
async cancelSubscription(userId: string): Promise<void>
async getSubscriptionPlans(): Promise<SubscriptionPlan[]>
async getUserPlan(userId: string): Promise<string>
```

---

#### 2.2. Cursos 🔥 ALTA
```typescript
async getCourses(query: CourseQuery): Promise<{ courses: Course[]; total: number }>
async getCourse(id: string): Promise<Course | undefined>
async getCourseWithLessons(id: string): Promise<Course & { lessons: Lesson[] } | undefined>
async getLessons(courseId: string): Promise<Lesson[]>
async getLesson(courseId: string, lessonId: string): Promise<Lesson | undefined>
async enrollInCourse(userId: string, courseId: string): Promise<void>
async getCourseProgress(userId: string, courseId: string): Promise<CourseProgress | undefined>
async updateCourseProgress(userId: string, courseId: string, lessonId: string, completed: boolean): Promise<void>
async getCompletedLessons(userId: string, courseId: string): Promise<string[]>
async hasUserEnrolled(userId: string, courseId: string): Promise<boolean>
```

---

#### 2.3. Guías 🟡 MEDIA
```typescript
async getGuides(query: GuideQuery): Promise<{ guides: Guide[]; total: number }>
async getGuide(id: string): Promise<Guide | undefined>
async createGuide(data: InsertGuide): Promise<Guide>
async updateGuide(id: string, data: Partial<InsertGuide>): Promise<Guide>
async deleteGuide(id: string): Promise<void>
async recordGuideView(guideId: string, userId?: string): Promise<void>
```

---

#### 2.4. Tools 🟡 BAJA
```typescript
async getTools(category?: string): Promise<Tool[]>
async getTool(id: string): Promise<Tool | undefined>
async createTool(data: InsertTool): Promise<Tool>
async updateTool(id: string, data: Partial<InsertTool>): Promise<Tool>
```

---

#### 2.5. Snippets 🟡 BAJA
```typescript
async getSnippets(query: SnippetQuery): Promise<{ snippets: Snippet[]; total: number }>
async getSnippet(id: string): Promise<Snippet | undefined>
async createSnippet(data: InsertSnippet): Promise<Snippet>
async updateSnippet(id: string, data: Partial<InsertSnippet>): Promise<Snippet>
```

---

#### 2.6. Dashboard Stats 🟡 MEDIA
```typescript
async getDashboardStats(userId: string): Promise<{
  streak: number;
  totalEarnings: number;
  completedCourses: number;
  purchasedProducts: number;
  favoriteGuides: number;
}>
```

---

## 3. BACKEND - ROUTES

### ✅ Rutas Existentes
- `/api/auth/*` (register, login, logout, user)
- `/api/favorites` (GET, POST, DELETE)
- `/api/affiliates/*` (5 endpoints)
- `/api/marketplace/*` (6 endpoints)

### ❌ Rutas Faltantes

#### 3.1. Suscripciones 🔥 ALTA
**Archivo:** `server/routes/subscription.routes.ts`

```
GET    /api/subscription/plans
GET    /api/subscription/current
POST   /api/subscription/upgrade
POST   /api/subscription/cancel
POST   /api/subscription/webhooks/stripe
```

---

#### 3.2. Cursos 🔥 ALTA
**Archivo:** `server/routes/courses.routes.ts`

```
GET    /api/courses
GET    /api/courses/:id
GET    /api/courses/:id/progress
GET    /api/courses/:id/lessons/:lessonId
POST   /api/courses/:id/enroll
POST   /api/courses/:id/lessons/:lessonId/complete
```

---

#### 3.3. Guías 🟡 MEDIA
**Archivo:** `server/routes/guides.routes.ts`

```
GET    /api/guides
GET    /api/guides/:id
POST   /api/guides/:id/view
```

---

#### 3.4. Tools 🟡 BAJA
**Archivo:** `server/routes/tools.routes.ts`

```
GET    /api/tools
GET    /api/tools/:id
POST   /api/tools/:id/execute
```

---

#### 3.5. Snippets 🟡 BAJA
**Archivo:** `server/routes/snippets.routes.ts`

```
GET    /api/snippets
GET    /api/snippets/:id
```

---

#### 3.6. Dashboard 🟡 MEDIA
**Archivo:** `server/routes/dashboard.routes.ts` o agregar a `routes.ts`

```
GET    /api/dashboard/stats
GET    /api/dashboard/recommendations
```

---

#### 3.7. Admin 🟢 BAJA
**Archivo:** `server/routes/admin.routes.ts`

```
GET    /api/admin/stats
GET    /api/admin/users
GET    /api/admin/products
POST   /api/admin/products
PUT    /api/admin/products/:id
DELETE /api/admin/products/:id
// CRUD para cursos, guías, etc.
```

---

## 4. BACKEND - MIDDLEWARE

### ✅ Middleware Existente
- `rateLimit.ts`
- `auth.ts` (isAuthenticated)

### ❌ Middleware Faltante

#### 4.1. Subscription Gating 🔥 ALTA
**Archivo:** `server/middleware/subscription.ts`

```typescript
export function requirePlan(allowedPlans: string[]) {
  return async (req: any, res: Response, next: NextFunction) => {
    const userId = (req.session as any).userId;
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
```

---

#### 4.2. Role Gating 🟢 BAJA
**Archivo:** `server/middleware/roles.ts`

```typescript
export function requireRole(allowedRoles: string[]) {
  return async (req: any, res: Response, next: NextFunction) => {
    const userId = (req.session as any).userId;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await storage.getUser(userId);
    const userRole = user?.role || "user";

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        message: "Insufficient permissions",
        requiredRole: allowedRoles[0],
        currentRole: userRole
      });
    }

    req.userRole = userRole;
    next();
  };
}
```

---

## 5. BACKEND - SERVICES

### ❌ Services Faltantes

#### 5.1. Stripe Service 🔥 ALTA
**Archivo:** `server/services/stripeService.ts`

```typescript
export class StripeService {
  async createCheckoutSession(data: { ... }): Promise<Stripe.Checkout.Session>
  async createPaymentIntent(data: { ... }): Promise<Stripe.PaymentIntent>
  async createSubscription(data: { ... }): Promise<Stripe.Subscription>
  async cancelSubscription(subscriptionId: string): Promise<Stripe.Subscription>
  async verifyWebhookSignature(payload: Buffer, signature: string): Promise<Stripe.Event>
}
```

---

#### 5.2. Subscription Service 🔥 ALTA
**Archivo:** `server/services/subscriptionService.ts`

```typescript
export class SubscriptionService {
  async upgradeUserPlan(userId: string, planId: string): Promise<{ checkoutUrl: string }>
  async cancelUserSubscription(userId: string): Promise<void>
  async getCurrentPlan(userId: string): Promise<string>
  async checkAccess(userId: string, requiredPlan: string): Promise<boolean>
}
```

---

#### 5.3. Course Service 🔥 ALTA
**Archivo:** `server/services/courseService.ts`

```typescript
export class CourseService {
  async enrollUser(userId: string, courseId: string): Promise<void>
  async completeLesson(userId: string, courseId: string, lessonId: string): Promise<void>
  async getProgress(userId: string, courseId: string): Promise<CourseProgress>
  async checkAccess(userId: string, courseId: string): Promise<boolean>
}
```

---

## 6. FRONTEND - HOOKS

### ✅ Hooks Existentes
- `useAuth.ts`
- `useAffiliates.ts`
- `use-toast.ts`
- `use-mobile.tsx`
- `useInstallPWA.ts`

### ❌ Hooks Faltantes

#### 6.1. Suscripciones 🔥 ALTA
**Archivo:** `client/src/hooks/useSubscription.ts`

```typescript
export function useSubscription()
export function useSubscriptionPlans()
export function useUpgradeSubscription()
```

---

#### 6.2. Marketplace 🔥 ALTA
**Archivo:** `client/src/hooks/useMarketplace.ts`

```typescript
export function useProducts(query?: ProductQuery)
export function useProduct(id: string)
export function usePurchases()
export function usePurchaseProduct()
```

**Nota:** Falta hook para Stripe Checkout y descargas.

---

#### 6.3. Cursos 🔥 ALTA
**Archivo:** `client/src/hooks/useCourses.ts`

```typescript
export function useCourses(query?: CourseQuery)
export function useCourse(id: string)
export function useCourseProgress(courseId: string)
export function useEnrollCourse()
export function useCompleteLesson()
```

---

#### 6.4. Guías 🟡 MEDIA
**Archivo:** `client/src/hooks/useGuides.ts`

```typescript
export function useGuides(query?: GuideQuery)
export function useGuide(id: string)
```

---

#### 6.5. Tools 🟡 BAJA
**Archivo:** `client/src/hooks/useTools.ts`

```typescript
export function useTools(category?: string)
export function useTool(id: string)
```

---

#### 6.6. Snippets 🟡 BAJA
**Archivo:** `client/src/hooks/useSnippets.ts`

```typescript
export function useSnippets(query?: SnippetQuery)
export function useSnippet(id: string)
```

---

#### 6.7. Dashboard 🟡 MEDIA
**Archivo:** `client/src/hooks/useDashboard.ts`

```typescript
export function useDashboardStats()
export function useRecommendations()
```

---

## 7. FRONTEND - COMPONENTES

### ✅ Componentes Existentes
- `TemplateCard.tsx` (parcialmente funcional)
- `CourseCard.tsx` (solo UI)
- `ResourceCard.tsx`
- `FavoriteButton.tsx`
- 60+ componentes base UI

### ❌ Componentes Faltantes

#### 7.1. Stripe Integration 🔥 ALTA
**Archivos:**
- `client/src/components/checkout/StripeCheckout.tsx`
- `client/src/components/checkout/StripeElements.tsx`
- `client/src/components/checkout/PaymentForm.tsx`

**Nota:** `TemplateCard.tsx` línea 52 tiene TODO para integrar Stripe Checkout.

---

#### 7.2. Subscription Components 🔥 ALTA
**Archivos:**
- `client/src/components/subscription/UpgradeBanner.tsx`
- `client/src/components/subscription/UpgradeModal.tsx`
- `client/src/components/subscription/PlanComparison.tsx`
- `client/src/components/subscription/PlanCard.tsx`

---

#### 7.3. Course Components 🔥 ALTA
**Archivos:**
- `client/src/components/courses/CoursePlayer.tsx`
- `client/src/components/courses/LessonView.tsx`
- `client/src/components/courses/ProgressBar.tsx`
- `client/src/components/courses/LessonList.tsx`

---

#### 7.4. Guide Components 🟡 MEDIA
**Archivos:**
- `client/src/components/guides/GuideView.tsx`
- `client/src/components/guides/MarkdownRenderer.tsx`

---

## 8. FRONTEND - PÁGINAS

### ✅ Páginas Existentes
- `/marketplace` ✅ (conectada)
- `/links` ✅ (conectada)
- `/favorites` ✅ (conectada)
- `/dashboard` ❌ (datos mock)
- `/courses` ❌ (datos mock)
- `/guides` ❌ (datos mock)
- `/tools` ❌ (datos mock)
- `/snippets` ❌ (datos mock)
- `/admin` ❌ (sin funcionalidad)

### ❌ Cambios Necesarios

#### 8.1. Dashboard 🟡 MEDIA
**Archivo:** `client/src/pages/dashboard/page.tsx`

**Problemas:**
- Stats hardcodeadas (`"12 Days"`, `"$1,240"`)
- Usa datos de `data.ts`

**Solución:**
- Conectar a `/api/dashboard/stats`
- Conectar a `/api/dashboard/recommendations`

---

#### 8.2. Courses 🔥 ALTA
**Archivo:** `client/src/pages/courses/page.tsx`

**Problemas:**
- Importa `courses` de `data.ts`
- No conectado al backend

**Solución:**
- Usar hook `useCourses()`
- Conectar a `/api/courses`

---

#### 8.3. Guides 🟡 MEDIA
**Archivo:** `client/src/pages/guides/page.tsx`

**Problemas:**
- Importa `guides` de `data.ts`
- No conectado al backend

**Solución:**
- Usar hook `useGuides()`
- Conectar a `/api/guides`

---

#### 8.4. Tools 🟡 BAJA
**Archivo:** `client/src/pages/tools/page.tsx`

**Solución:**
- Usar hook `useTools()`
- Conectar a `/api/tools`

---

#### 8.5. Snippets 🟡 BAJA
**Archivo:** `client/src/pages/snippets/page.tsx`

**Solución:**
- Usar hook `useSnippets()`
- Conectar a `/api/snippets`

---

#### 8.6. Admin 🟢 BAJA
**Archivo:** `client/src/pages/admin/page.tsx`

**Problemas:**
- Stats mostrando "-"
- Sin funcionalidad real

**Solución:**
- Conectar a `/api/admin/stats`
- Implementar CRUD

---

#### 8.7. Course Detail 🔥 ALTA
**Archivo:** `client/src/pages/courses/[id]/page.tsx`

Mostrar: detalle del curso, lista de lecciones, progreso, botón de inscripción, player.

---

#### 8.8. Guide Detail 🟡 MEDIA
**Archivo:** `client/src/pages/guides/[id]/page.tsx`

Mostrar: contenido completo (Markdown), tiempo de lectura, botón de favorito.

---

## 9. CONFIGURACIÓN

### ❌ Variables de Entorno Faltantes

#### 9.1. Stripe 🔥 ALTA
```bash
STRIPE_SECRET_KEY=sk_...
STRIPE_PUBLISHABLE_KEY=pk_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Nota:** `marketplace.routes.ts` verifica `STRIPE_SECRET_KEY` pero no está configurado.

---

#### 9.2. Base de Datos 🔥 ALTA
```bash
DATABASE_URL=postgresql://...
```

Verificar que esté configurado para migraciones.

---

#### 9.3. Session Secret ✅
```bash
SESSION_SECRET=...
```

Probablemente ya existe.

---

## 10. SCRIPTS

### ✅ Scripts Existentes
- `server/scripts/seed-affiliates.ts`
- `server/scripts/seed-products.ts`

### ❌ Scripts Faltantes

#### 10.1. Seed de Planes 🔥 ALTA
**Archivo:** `server/scripts/seed-subscription-plans.ts`

Poblar: free (0), pro ($19/mes), business ($49/mes)

**Comando:** `npm run db:seed:subscription-plans`

---

#### 10.2. Seed de Cursos 🔥 ALTA
**Archivo:** `server/scripts/seed-courses.ts`

Migrar datos de `data.ts` → DB, crear lecciones de ejemplo

**Comando:** `npm run db:seed:courses`

---

#### 10.3. Seed de Guías 🟡 MEDIA
**Archivo:** `server/scripts/seed-guides.ts`

Migrar datos de `data.ts` → DB, agregar contenido Markdown

**Comando:** `npm run db:seed:guides`

---

#### 10.4. Seed de Tools 🟡 BAJA
**Archivo:** `server/scripts/seed-tools.ts`

**Comando:** `npm run db:seed:tools`

---

#### 10.5. Seed de Snippets 🟡 BAJA
**Archivo:** `server/scripts/seed-snippets.ts`

**Comando:** `npm run db:seed:snippets`

---

#### 10.6. Aplicar Migraciones 🔥 ALTA
```bash
npm run db:push
```

Crea todas las tablas faltantes en la base de datos.

---

## 11. INTEGRACIONES

### ❌ Integraciones Faltantes

#### 11.1. Stripe Checkout Frontend 🔥 ALTA
**Archivo:** `client/src/components/ui/TemplateCard.tsx`

**Problema:**
- Línea 52: TODO "Integrar Stripe Checkout o Stripe Elements"
- `purchaseMutation.onSuccess` solo muestra toast

**Solución:**
- Instalar `@stripe/stripe-js` y `@stripe/react-stripe-js`
- Crear componente `StripeCheckout` o usar Stripe Checkout Session
- Redirigir a checkout después de crear purchase

---

#### 11.2. Stripe Webhook Configuración 🔥 ALTA
**Archivo:** `server/routes/marketplace.routes.ts`

**Problema:**
- Webhook endpoint existe pero necesita configuración en Stripe Dashboard

**Solución:**
- Configurar webhook en Stripe Dashboard → `/api/marketplace/webhooks/stripe`
- Agregar `STRIPE_WEBHOOK_SECRET` en `.env`

---

#### 11.3. Stripe Subscription Webhooks 🔥 ALTA
**Problema:**
- No existe webhook para suscripciones

**Solución:**
- Crear endpoint `/api/subscription/webhooks/stripe`
- Manejar eventos: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`

---

## 📊 RESUMEN POR PRIORIDAD

### 🔥 ALTA PRIORIDAD

1. **Sistema de Suscripciones**
   - Tablas: `subscription_plans`, `subscriptions`
   - Storage: 6 métodos
   - Routes: 5 endpoints
   - Middleware: `requirePlan()`
   - Frontend: 3 hooks, 4 componentes
   - Script: seed de planes

2. **Integración Stripe Completa**
   - Variables de entorno: 3
   - Frontend: Stripe Checkout
   - Webhooks: marketplace + subscriptions
   - Service: `stripeService.ts`

3. **Sistema de Cursos**
   - Tablas: `courses`, `lessons`, `course_progress`
   - Storage: 9 métodos
   - Routes: 6 endpoints
   - Frontend: 4 hooks, 4 componentes, 1 página nueva
   - Script: seed de cursos

---

### 🟡 MEDIA PRIORIDAD

4. **Guías**
   - Tabla: `guides`
   - Storage: 6 métodos
   - Routes: 3 endpoints
   - Frontend: 2 hooks, 2 componentes, 1 página nueva
   - Script: seed de guías

5. **Dashboard Stats**
   - Storage: 1 método
   - Routes: 2 endpoints
   - Frontend: 2 hooks
   - Cambios: `dashboard/page.tsx`

---

### 🟢 BAJA PRIORIDAD

6. **Tools**
   - Tabla: `tools`
   - Storage: 4 métodos
   - Routes: 3 endpoints
   - Frontend: 2 hooks
   - Script: seed de tools

7. **Snippets**
   - Tabla: `snippets`
   - Storage: 4 métodos
   - Routes: 2 endpoints
   - Frontend: 2 hooks
   - Script: seed de snippets

8. **Admin Panel**
   - Routes: múltiples endpoints CRUD
   - Frontend: mejorar `admin/page.tsx`

9. **Consultoría**
   - Tablas: `consultation_services`, `consultation_bookings`
   - Storage: múltiples métodos
   - Routes: múltiples endpoints

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

### Fase 1: Monetización Core (Semanas 1-2)
- [ ] Crear tablas de suscripciones
- [ ] Implementar middleware `requirePlan()`
- [ ] Crear endpoints de suscripciones
- [ ] Integrar Stripe Checkout en frontend
- [ ] Configurar webhooks de Stripe
- [ ] Crear componentes de upgrade
- [ ] Seed de planes de suscripción

### Fase 2: Contenido Premium (Semanas 3-4)
- [ ] Crear tablas de cursos
- [ ] Implementar sistema de lecciones
- [ ] Crear endpoints de cursos
- [ ] Crear player de cursos
- [ ] Migrar guías a DB
- [ ] Seed de cursos y guías

### Fase 3: Mejoras (Semanas 5-6)
- [ ] Dashboard con stats reales
- [ ] Migrar tools y snippets a DB
- [ ] Panel admin básico
- [ ] Mejoras de UX

---

**Última actualización:** 2025-01-08
