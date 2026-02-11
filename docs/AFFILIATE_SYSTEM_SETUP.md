# 🎯 Sistema de Afiliación - Guía de Setup

## ✅ Implementación Completada

El sistema de afiliación ha sido implementado completamente. Aquí está lo que se ha creado:

### **Backend:**
- ✅ Tablas `affiliate_links` y `affiliate_clicks` en la base de datos
- ✅ Métodos de storage para gestionar enlaces y tracking
- ✅ 3 endpoints de API:
  - `GET /api/affiliates` - Listar enlaces
  - `GET /api/affiliates/:id/click` - Registrar click y redirigir
  - `GET /api/affiliates/stats` - Estadísticas (requiere auth)

### **Frontend:**
- ✅ Hook `useAffiliates` para consumir la API
- ✅ Página de Links actualizada para usar datos de la DB
- ✅ Tracking automático de clicks

---

## 🚀 Pasos para Activar el Sistema

### **1. Aplicar Migraciones de Base de Datos**

```bash
npm run db:push
```

Esto creará las tablas `affiliate_links` y `affiliate_clicks` en tu base de datos PostgreSQL.

### **2. Seed de Datos Iniciales**

Ejecuta el script de seed para migrar los 10 enlaces existentes de `data.ts` a la base de datos:

```bash
npm run db:seed:affiliates
```

Esto insertará todos los enlaces de afiliados con URLs de tracking configuradas.

### **3. Verificar que Funciona**

1. Inicia el servidor:
   ```bash
   npm run dev
   ```

2. Visita la página de Links en tu aplicación: `/links`

3. Haz click en cualquier enlace - debería redirigirte a la URL del afiliado con parámetros de tracking.

4. Verifica en la base de datos que se están registrando los clicks:
   ```sql
   SELECT * FROM affiliate_clicks ORDER BY clicked_at DESC LIMIT 10;
   ```

---

## 📊 Cómo Funciona

### **Flujo de Tracking:**

1. Usuario visita `/links` → Frontend carga enlaces desde `/api/affiliates`
2. Usuario hace click en un enlace → Frontend navega a `/api/affiliates/:id/click?redirect=true`
3. Backend registra el click en `affiliate_clicks` con:
   - ID del enlace
   - ID del usuario (si está autenticado)
   - IP address
   - User agent
   - Referer
4. Backend redirige (302) a la URL de afiliado con parámetros de tracking

### **URLs de Tracking:**

Los enlaces se convierten automáticamente de:
```
https://vercel.com
```

A:
```
https://vercel.com?ref=vibekit&utm_source=vibekit&utm_medium=affiliate
```

---

## 📈 Ver Estadísticas

### **Desde la API:**

```bash
# Obtener estadísticas (requiere autenticación)
curl -X GET http://localhost:5000/api/affiliates/stats \
  -H "Cookie: your-session-cookie"
```

Respuesta:
```json
{
  "totalClicks": 150,
  "clicksByLink": [
    {
      "linkId": "abc123",
      "name": "Vercel",
      "count": 45
    },
    {
      "linkId": "def456",
      "name": "Supabase",
      "count": 32
    }
  ],
  "clicksByDate": [
    {
      "date": "2025-01-02",
      "count": 12
    }
  ]
}
```

### **Desde la Base de Datos:**

```sql
-- Total de clicks
SELECT COUNT(*) FROM affiliate_clicks;

-- Clicks por enlace
SELECT 
  al.name,
  COUNT(ac.id) as clicks
FROM affiliate_links al
LEFT JOIN affiliate_clicks ac ON al.id = ac.link_id
GROUP BY al.id, al.name
ORDER BY clicks DESC;

-- Clicks por fecha
SELECT 
  DATE(clicked_at) as date,
  COUNT(*) as clicks
FROM affiliate_clicks
GROUP BY DATE(clicked_at)
ORDER BY date DESC
LIMIT 30;
```

---

## 🔧 Agregar Nuevos Enlaces de Afiliado

### **Opción 1: Desde la Base de Datos**

```sql
INSERT INTO affiliate_links (name, url, affiliate_url, category, description, emoji, is_active)
VALUES (
  'Nuevo Servicio',
  'https://ejemplo.com',
  'https://ejemplo.com?ref=vibekit&utm_source=vibekit&utm_medium=affiliate',
  'Categoría',
  'Descripción del servicio',
  '🎯',
  true
);
```

### **Opción 2: Crear Script de Seed Adicional**

Puedes crear más scripts de seed siguiendo el patrón de `seed-affiliates.ts`.

---

## 🎨 Personalizar URLs de Tracking

Si necesitas personalizar los parámetros de tracking, edita el script de seed:

```typescript
// server/scripts/seed-affiliates.ts

const urlObj = new URL(link.url);
urlObj.searchParams.set('ref', 'vibekit');
urlObj.searchParams.set('utm_source', 'vibekit');
urlObj.searchParams.set('utm_medium', 'affiliate');
// Agregar más parámetros si es necesario
urlObj.searchParams.set('campaign', 'vibekit-2025');
```

---

## 🐛 Troubleshooting

### **Problema: Los enlaces no redirigen**

- Verifica que las tablas existen: `SELECT * FROM affiliate_links LIMIT 1;`
- Verifica que hay datos: `SELECT COUNT(*) FROM affiliate_links;`
- Revisa los logs del servidor para errores

### **Problema: No se registran clicks**

- Verifica que la tabla `affiliate_clicks` existe
- Revisa los logs del servidor
- Verifica que el `linkId` en la URL coincide con un ID en la DB

### **Problema: Error 404 al hacer click**

- Verifica que el ID del enlace existe en la base de datos
- Verifica que `isActive = true` en el enlace

---

## 📝 Próximos Pasos

1. **Dashboard de Estadísticas:** Crear una página UI para ver estadísticas de afiliados
2. **Filtros:** Agregar filtros por categoría en la UI
3. **Admin Panel:** Crear panel para gestionar enlaces (CRUD)
4. **Notificaciones:** Notificar cuando se alcancen milestones de clicks

---

## ✅ Checklist de Verificación

- [ ] Migraciones aplicadas (`npm run db:push`)
- [ ] Datos seed ejecutados (`npm run db:seed:affiliates`)
- [ ] Servidor iniciado (`npm run dev`)
- [ ] Página `/links` carga correctamente
- [ ] Clicks se registran en la base de datos
- [ ] Redirección funciona correctamente
- [ ] Estadísticas se pueden obtener desde la API

---

**¡El sistema de afiliación está listo para usar!** 🎉

