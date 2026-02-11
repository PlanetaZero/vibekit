# 🚀 FASE 4: IMPLEMENTACIÓN INCREMENTAL - Guía Práctica

**Metodología:** Identificar UI → Diseñar API → Implementar Backend → Conectar Frontend → Testing

---

## 📦 EJEMPLO 1: SISTEMA DE AFILIACIÓN (Prioridad Alta)

### **PASO 1: Identificar Componente UI Existente**

**Archivo:** `client/src/pages/links/page.tsx`

```typescript
// Estado actual: usa datos mock de data.ts
import { affiliateLinks } from '@/lib/data';

export default function Links() {
  return (
    <MainShell>
      <SectionHeader title="Affiliate Links" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {affiliateLinks.map((link, i) => (
          <ResourceCard key={i} item={{...link, id: `aff-${i}`, title: link.name}} />
        ))}
      </div>
    </MainShell>
  );
}
```

**Problema:** URLs directas sin tracking, no hay analytics.

---

### **PASO 2: Diseñar API Contract (OpenAPI/Swagger)**

```yaml
# api/affiliates.yaml

paths:
  /api/affiliates:
    get:
      summary: Listar enlaces de afiliados
      tags: [Affiliates]
      parameters:
        - name: category
          in: query
          schema:
            type: string
      responses:
        200:
          description: Lista de enlaces
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/AffiliateLink'
  
  /api/affiliates/{id}/click:
    get:
      summary: Registrar click y redirigir
      tags: [Affiliates]
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
        - name: redirect
          in: query
          schema:
            type: boolean
            default: true
      responses:
        302:
          description: Redirección a URL de afiliado
        200:
          description: URL de redirección (si redirect=false)
          content:
            application/json:
              schema:
                type: object
                properties:
                  url:
                    type: string
  
  /api/affiliates/stats:
    get:
      summary: Estadísticas de clicks
      tags: [Affiliates]
      security:
        - cookieAuth: []
      parameters:
        - name: linkId
          in: query
          schema:
            type: string
        - name: startDate
          in: query
          schema:
            type: string
            format: date
        - name: endDate
          in: query
          schema:
            type: string
            format: date
      responses:
        200:
          description: Estadísticas
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AffiliateStats'

components:
  schemas:
    AffiliateLink:
      type: object
      properties:
        id:
          type: string
        name:
          type: string
        url:
          type: string
        affiliateUrl:
          type: string
        category:
          type: string
        description:
          type: string
        emoji:
          type: string
        isActive:
          type: boolean
    
    AffiliateStats:
      type: object
      properties:
        totalClicks:
          type: number
        clicksByLink:
          type: array
          items:
            type: object
            properties:
              linkId:
                type: string
              name:
                type: string
              count:
                type: number
        clicksByDate:
          type: array
          items:
            type: object
            properties:
              date:
                type: string
              count:
                type: number
```

---

### **PASO 3: Implementar Endpoint + Modelo DB**

#### **3.1. Actualizar Schema**

```typescript
// shared/schema.ts - Agregar al final del archivo

export const affiliateLinks = pgTable("affiliate_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  url: varchar("url").notNull(),
  affiliateUrl: varchar("affiliate_url").notNull(),
  category: varchar("category").notNull(),
  description: text("description"),
  emoji: varchar("emoji"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_affiliate_category").on(table.category),
]);

export const affiliateClicks = pgTable("affiliate_clicks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  linkId: varchar("link_id").notNull().references(() => affiliateLinks.id),
  userId: varchar("user_id").references(() => users.id),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  referer: text("referer"),
  clickedAt: timestamp("clicked_at").defaultNow(),
}, (table) => [
  index("IDX_affiliate_clicks_link").on(table.linkId),
  index("IDX_affiliate_clicks_date").on(table.clickedAt),
]);

// Schemas Zod
export const insertAffiliateLinkSchema = createInsertSchema(affiliateLinks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type AffiliateLink = typeof affiliateLinks.$inferSelect;
export type InsertAffiliateLink = z.infer<typeof insertAffiliateLinkSchema>;
export type AffiliateClick = typeof affiliateClicks.$inferSelect;
```

#### **3.2. Crear Storage Methods**

```typescript
// server/storage.ts - Agregar métodos a DatabaseStorage

async getAffiliateLinks(category?: string): Promise<AffiliateLink[]> {
  const query = db.select().from(affiliateLinks).where(eq(affiliateLinks.isActive, true));
  
  if (category) {
    return await query.where(eq(affiliateLinks.category, category));
  }
  
  return await query;
}

async getAffiliateLink(id: string): Promise<AffiliateLink | undefined> {
  const [link] = await db
    .select()
    .from(affiliateLinks)
    .where(and(
      eq(affiliateLinks.id, id),
      eq(affiliateLinks.isActive, true)
    ));
  return link;
}

async trackAffiliateClick(data: {
  linkId: string;
  userId?: string;
  ipAddress?: string;
  userAgent?: string;
  referer?: string;
}): Promise<AffiliateClick> {
  const [click] = await db
    .insert(affiliateClicks)
    .values({
      linkId: data.linkId,
      userId: data.userId,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      referer: data.referer,
    })
    .returning();
  return click;
}

async getAffiliateStats(options: {
  linkId?: string;
  startDate?: Date;
  endDate?: Date;
}): Promise<{
  totalClicks: number;
  clicksByLink: Array<{ linkId: string; name: string; count: number }>;
  clicksByDate: Array<{ date: string; count: number }>;
}> {
  // Implementar queries agregadas con Drizzle
  // ...
}
```

#### **3.3. Crear Rutas**

```typescript
// server/routes/affiliate.routes.ts

import type { Express } from "express";
import { storage } from "../storage";

export function registerAffiliateRoutes(app: Express) {
  // GET /api/affiliates - Listar enlaces
  app.get('/api/affiliates', async (req, res) => {
    try {
      const { category } = req.query;
      const links = await storage.getAffiliateLinks(
        category as string | undefined
      );
      res.json(links);
    } catch (error) {
      console.error("Error fetching affiliate links:", error);
      res.status(500).json({ message: "Failed to fetch affiliate links" });
    }
  });

  // GET /api/affiliates/:id/click - Registrar click y redirigir
  app.get('/api/affiliates/:id/click', async (req, res) => {
    try {
      const { id } = req.params;
      const { redirect } = req.query;
      const shouldRedirect = redirect !== 'false';

      const link = await storage.getAffiliateLink(id);
      if (!link) {
        return res.status(404).json({ message: "Affiliate link not found" });
      }

      // Registrar click
      await storage.trackAffiliateClick({
        linkId: id,
        userId: (req as any).user?.claims?.sub,
        ipAddress: req.ip || req.socket.remoteAddress,
        userAgent: req.get('user-agent'),
        referer: req.get('referer'),
      });

      if (shouldRedirect) {
        return res.redirect(302, link.affiliateUrl);
      }

      res.json({ url: link.affiliateUrl });
    } catch (error) {
      console.error("Error tracking affiliate click:", error);
      res.status(500).json({ message: "Failed to track click" });
    }
  });

  // GET /api/affiliates/stats - Estadísticas (requiere auth)
  app.get('/api/affiliates/stats', isAuthenticated, async (req: any, res) => {
    try {
      const { linkId, startDate, endDate } = req.query;
      
      const stats = await storage.getAffiliateStats({
        linkId: linkId as string | undefined,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      });

      res.json(stats);
    } catch (error) {
      console.error("Error fetching affiliate stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });
}
```

#### **3.4. Registrar Rutas en index**

```typescript
// server/routes.ts - Agregar import y llamada

import { registerAffiliateRoutes } from "./routes/affiliate.routes";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  await setupAuth(app);
  
  // ... rutas existentes ...
  
  // Nuevas rutas de afiliados
  registerAffiliateRoutes(app);
  
  return httpServer;
}
```

---

### **PASO 4: Conectar UI Existente**

#### **4.1. Crear Hook Personalizado**

```typescript
// client/src/hooks/useAffiliates.ts

import { useQuery } from '@tanstack/react-query';

export function useAffiliates(category?: string) {
  return useQuery({
    queryKey: ['/api/affiliates', category],
    queryFn: async () => {
      const url = category 
        ? `/api/affiliates?category=${category}`
        : '/api/affiliates';
      const res = await fetch(url, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch affiliates');
      return res.json();
    },
  });
}
```

#### **4.2. Actualizar Componente UI**

```typescript
// client/src/pages/links/page.tsx - Versión actualizada

import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ResourceCard } from '@/components/ui/ResourceCard';
import { useAffiliates } from '@/hooks/useAffiliates';
import { Link, Loader2 } from 'lucide-react';

export default function Links() {
  const { data: links = [], isLoading } = useAffiliates();

  if (isLoading) {
    return (
      <MainShell>
        <SectionHeader title="Affiliate Links" icon={Link} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </MainShell>
    );
  }

  return (
    <MainShell>
      <SectionHeader 
        title="Affiliate Links" 
        description="Our curated list of partners. Use these links to support us."
        icon={Link}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {links.map((link: any) => (
          <ResourceCard 
            key={link.id} 
            item={{
              ...link, 
              id: link.id, 
              title: link.name,
              // Usar URL de tracking en lugar de URL directa
              url: `/api/affiliates/${link.id}/click?redirect=true`
            }} 
          />
        ))}
      </div>
    </MainShell>
  );
}
```

#### **4.3. Actualizar ResourceCard para Tracking**

```typescript
// client/src/components/ui/ResourceCard.tsx - Modificar link

{item.url && (
  <a 
    href={item.url}
    onClick={(e) => {
      // Si es URL de tracking, dejar que el backend maneje la redirección
      if (item.url.startsWith('/api/affiliates')) {
        // El backend redirigirá automáticamente
        return;
      }
      // Para otros links, comportamiento normal
    }}
    target={item.url.startsWith('/api/affiliates') ? '_self' : '_blank'}
    rel="noopener noreferrer"
    className="text-sm font-medium text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
  >
    Visit <ArrowUpRight className="w-3 h-3" />
  </a>
)}
```

---

### **PASO 5: Añadir Testing**

#### **5.1. Test de Storage**

```typescript
// server/__tests__/storage/affiliate.test.ts

import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from '../../storage';
import { db } from '../../db';
import { affiliateLinks, affiliateClicks } from '@shared/schema';

describe('Affiliate Storage', () => {
  beforeEach(async () => {
    // Limpiar datos de test
    await db.delete(affiliateClicks);
    await db.delete(affiliateLinks);
  });

  it('should get all affiliate links', async () => {
    // Seed test data
    await db.insert(affiliateLinks).values({
      name: 'Test Link',
      url: 'https://example.com',
      affiliateUrl: 'https://example.com?ref=vibekit',
      category: 'Hosting',
      isActive: true,
    });

    const links = await storage.getAffiliateLinks();
    expect(links).toHaveLength(1);
    expect(links[0].name).toBe('Test Link');
  });

  it('should track affiliate click', async () => {
    // Crear link primero
    const [link] = await db.insert(affiliateLinks).values({
      name: 'Test Link',
      url: 'https://example.com',
      affiliateUrl: 'https://example.com?ref=vibekit',
      category: 'Hosting',
      isActive: true,
    }).returning();

    // Track click
    const click = await storage.trackAffiliateClick({
      linkId: link.id,
      ipAddress: '127.0.0.1',
      userAgent: 'test-agent',
    });

    expect(click.linkId).toBe(link.id);
    expect(click.ipAddress).toBe('127.0.0.1');
  });
});
```

#### **5.2. Test de API**

```typescript
// server/__tests__/routes/affiliate.test.ts

import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../index';

describe('GET /api/affiliates', () => {
  it('should return list of affiliate links', async () => {
    const res = await request(app)
      .get('/api/affiliates')
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should filter by category', async () => {
    const res = await request(app)
      .get('/api/affiliates?category=Hosting')
      .expect(200);

    res.body.forEach((link: any) => {
      expect(link.category).toBe('Hosting');
    });
  });
});

describe('GET /api/affiliates/:id/click', () => {
  it('should redirect to affiliate URL', async () => {
    // Primero crear un link de test
    // ...
    
    const res = await request(app)
      .get('/api/affiliates/test-id/click')
      .expect(302);

    expect(res.headers.location).toContain('example.com');
  });

  it('should return URL if redirect=false', async () => {
    const res = await request(app)
      .get('/api/affiliates/test-id/click?redirect=false')
      .expect(200);

    expect(res.body.url).toBeDefined();
  });
});
```

---

### **PASO 6: Migración de Datos**

#### **6.1. Script de Seed**

```typescript
// server/scripts/seed-affiliates.ts

import { db } from '../db';
import { affiliateLinks } from '@shared/schema';
import { affiliateLinksData } from '../../client/src/lib/data';

async function seedAffiliates() {
  console.log('Seeding affiliate links...');

  for (const link of affiliateLinksData) {
    await db.insert(affiliateLinks).values({
      name: link.name,
      url: link.url,
      affiliateUrl: `${link.url}?ref=vibekit&utm_source=vibekit&utm_medium=affiliate`,
      category: link.category,
      description: link.description,
      emoji: link.emoji,
      isActive: true,
    });
  }

  console.log('✅ Affiliate links seeded');
}

seedAffiliates().catch(console.error);
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

- [ ] **Schema DB:** Tablas `affiliate_links` y `affiliate_clicks` creadas
- [ ] **Migración:** Ejecutar `npm run db:push`
- [ ] **Seed:** Ejecutar script de seed de datos
- [ ] **Storage:** Métodos implementados en `storage.ts`
- [ ] **Routes:** Rutas creadas en `routes/affiliate.routes.ts`
- [ ] **Registro:** Rutas registradas en `routes.ts`
- [ ] **Hook:** `useAffiliates` creado
- [ ] **UI:** Componente `links/page.tsx` actualizado
- [ ] **Tests:** Tests unitarios y de integración escritos
- [ ] **Verificación:** Probar flujo completo end-to-end

---

## 🎯 RESULTADO ESPERADO

1. ✅ Enlaces de afiliados cargados desde DB
2. ✅ Clicks trackeados automáticamente
3. ✅ Redirección a URLs con parámetros de tracking
4. ✅ Dashboard de estadísticas funcional
5. ✅ UI completamente conectada al backend

---

**Siguiente ejemplo:** Marketplace (Sistema de Pagos con Stripe)

