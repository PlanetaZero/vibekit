# Memoria del proyecto: VibeKit

## Visión general

VibeKit es una aplicación **full‑stack TypeScript** construida con **React 19**, **Vite** y **Express**. Proporciona un panel modular con múltiples páginas de funciones (guías, herramientas, marketplace, etc.) y un sistema de autenticación basado en **Replit**. Los usuarios pueden gestionar sus **favoritos** personales mediante una API REST respaldada por **Drizzle ORM** y una base de datos PostgreSQL (o Neon).

## Stack tecnológico

- **Frontend**: React (TSX), Vite, Tailwind CSS, componentes Radix UI, TanStack React Query, Wouter para el enrutamiento.
- **Backend**: Node.js, Express, TypeScript, Drizzle ORM, PostgreSQL (Neon), autenticación Replit (OAuth), servidor HTTP mediante el módulo `http`.
- **Compartido**: esquemas Zod (`@shared/schema`), librerías utilitarias (clsx, lucide-react, framer‑motion, etc.).
- **Herramientas de desarrollo**: plugins Vite (cartographer, dev‑banner, runtime‑error‑modal), TypeScript, ESLint/Prettier (no mostrados pero habituales), `tsx` para ejecutar TS directamente.

## Estructura del frontend (`/client/src`)

- **Entrada**: `main.tsx` → renderiza `<App />`.
- **App.tsx**: Configura `QueryClientProvider`, `AppProvider` (contexto) y el enrutamiento mediante **Wouter**.
- **Páginas** (en `pages/`):
  - `landing` – página pública de inicio.
  - `dashboard` – vista principal autenticada.
  - `guides`, `tools`, `links`, `library`, `snippets`, `marketplace`, `courses`, `services`, `favorites` – secciones de funcionalidades.
  - `auth` – UI de autenticación (login, callback, etc.).
  - `not‑found.tsx` – fallback 404.
- **Contexto**: `AppContext` provee estado global (p. ej. información del usuario, tema).
- **Hooks**: `useAuth` (estado de autenticación) y otros hooks personalizados en `hooks/`.
- **Estilos**: Tailwind CSS (configurado en `tailwind.config.js` vía `postcss.config.js`).

## Estructura del backend (`/server`)

- **Entrada**: `index.ts` (crea el servidor HTTP, registra rutas y arranca la escucha).
- **Rutas (`routes.ts`):**
  - `GET /api/auth/user` – devuelve el perfil del usuario autenticado.
  - `GET /api/favorites` – lista los favoritos del usuario.
  - `POST /api/favorites` – agrega un favorito (validado con el esquema Zod `insertFavoriteSchema`).
  - `DELETE /api/favorites/:itemId` – elimina un favorito.
- **Autenticación (`replitAuth.ts`)**: Configura OAuth de Replit, provee el middleware `setupAuth` y la guardia `isAuthenticated`.
- **Almacenamiento (`storage.ts`)**: Implementa el acceso a datos usando **Drizzle ORM** – funciones como `getUser`, `getFavorites`, `addFavorite`, `removeFavorite`.
- **Configuración de base de datos (`db.ts`)**: Configuración de la conexión Drizzle.
- **Recursos estáticos (`static.ts`)**: Sirve los archivos del cliente compilado en producción.

## Esquemas compartidos (`/shared/schema`)

- Contiene esquemas Zod para la validación de peticiones (p. ej. `insertFavoriteSchema`).

## Gestión de estado y obtención de datos

- **React Query** (`@tanstack/react-query`) maneja el estado del servidor para autenticación, favoritos, etc.
- Hooks personalizados envuelven consultas/mutaciones para ofrecer una API limpia en los componentes.

## Flujo de autenticación

1. El usuario visita la aplicación → `useAuth` verifica la sesión.
2. Si no está autenticado, el router muestra la página **Landing**.
3. El flujo OAuth de Replit redirige de vuelta; `setupAuth` almacena cookies de sesión.
4. Las rutas autenticadas se vuelven accesibles (Dashboard y demás páginas).

## Sistema de diseño

- UI construida principalmente con los componentes **Radix UI** (Accordion, Dialog, Tooltip, etc.) y estilizada mediante utilidades Tailwind.
- Íconos de **lucide‑react**.
- Animaciones con **framer‑motion** y notificaciones toast mediante **sonner**.

## Compilación y ejecución

```bash
# Desarrollo
npm run dev:client   # Servidor Vite en el puerto 5000
npm run dev          # Inicia el servidor Express (modo desarrollo)

# Compilación para producción
npm run build        # Ejecuta script/build.ts → crea `dist/`
npm start            # Ejecuta el servidor compilado (`dist/index.cjs`)
```

## Resumen de características del proyecto

- **Modular**: Directorios separados para cliente y servidor, con clara separación de responsabilidades.
- **Tipado completo**: Cobertura total con TypeScript, Zod para validación en tiempo de ejecución.
- **Escalable**: Drizzle ORM para migraciones de base de datos, React Query para caché.
- **UI extensible**: Radix UI + Tailwind permite añadir rápidamente nuevas páginas/componentes.
- **Autenticación**: OAuth de Replit simplifica la gestión de usuarios sin necesidad de un servidor de auth propio.
- **Rico en funcionalidades**: Múltiples páginas específicas del dominio (guías, marketplace, cursos, etc.) listas para añadir lógica de negocio adicional.

---

_Este archivo de memoria captura el estado actual del proyecto VibeKit al 2025‑12‑02._
