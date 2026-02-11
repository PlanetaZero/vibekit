# 🚀 VibeKit Business Edition

Plataforma "all-in-one" de monetización para la comunidad "Vibe Coding" con múltiples vías de ingresos.

## 📚 Documentación

Toda la documentación del proyecto está disponible en la carpeta [`docs/`](./docs/):

- **[PROJECT_INFO.md](./docs/PROJECT_INFO.md)** - Información general del proyecto
- **[ARCHITECTURE.md](./docs/ARCHITECTURE.md)** - Arquitectura del sistema
- **[GAPS_ANALYSIS.md](./docs/GAPS_ANALYSIS.md)** - Análisis de gaps UI-Backend
- **[IMPLEMENTATION_GUIDE.md](./docs/IMPLEMENTATION_GUIDE.md)** - Guía de implementación
- **[TASKS.md](./docs/TASKS.md)** - Tareas pendientes

### Documentación Específica

- **[AFFILIATE_SYSTEM_SETUP.md](./docs/AFFILIATE_SYSTEM_SETUP.md)** - Sistema de afiliación
- **[MONETIZATION_STRATEGY.md](./docs/MONETIZATION_STRATEGY.md)** - Estrategia de monetización
- **[PWA_SETUP.md](./docs/PWA_SETUP.md)** - Configuración PWA
- **[CREAR_BASE_DATOS.md](./docs/CREAR_BASE_DATOS.md)** - Guía de base de datos

## 🚀 Inicio Rápido

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Aplicar migraciones de base de datos
npm run db:push

# Poblar datos iniciales
npm run db:seed:affiliates
npm run db:seed:products
```

## 🛠️ Stack Tecnológico

- **Frontend:** React 19, Vite 7, TailwindCSS 4, Wouter 3
- **Backend:** Node.js, Express.js 4, TypeScript 5.6
- **Base de Datos:** PostgreSQL (Neon Serverless), Drizzle ORM
- **Autenticación:** Replit Auth (OAuth/OpenID Connect)

## 📦 Funcionalidades

- ✅ Sistema de afiliación con tracking
- ✅ Marketplace con integración Stripe
- ✅ Sistema de favoritos sincronizado
- ✅ Autenticación completa
- ✅ UI completa y responsive

## 📝 Estado del Proyecto

**Estado:** ✅ MVP funcional (con funcionalidades desconectadas)

Ver [PROJECT_INFO.md](./docs/PROJECT_INFO.md) para más detalles sobre el estado actual.

## 🔗 Enlaces Útiles

- [Análisis de Gaps](./docs/GAPS_ANALYSIS.md)
- [Guía de Implementación](./docs/IMPLEMENTATION_GUIDE.md)
- [Arquitectura](./docs/ARCHITECTURE.md)

