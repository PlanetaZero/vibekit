# Tareas Pendientes y Funcionalidades Faltantes

A continuación se detalla una lista de las funcionalidades que, aunque tienen presencia en la interfaz de usuario (UI), aún no están completamente implementadas en el backend o requieren desarrollo adicional.

## 1. Integración Backend de Recursos

Actualmente, la mayoría de los datos mostrados en la aplicación son estáticos y están hardcodeados en el cliente (`client/src/lib/data.ts`). Se requiere crear modelos de base de datos, rutas de API y lógica de controlador para:

- **Guías (Guides)**: Permitir crear, editar y eliminar guías desde un panel de administración.
- **Herramientas (Tools)**: Gestión dinámica de las herramientas disponibles.
- **Snippets**: Permitir a los usuarios (o administradores) agregar nuevos fragmentos de código.
- **Enlaces (Links)**: Gestión de enlaces de afiliados o recursos externos.
- **Cursos (Courses)**: Gestión de cursos, lecciones y progreso del usuario.
- **Plantillas (Marketplace)**: Gestión de productos digitales.

## 2. Autenticación y Perfil de Usuario

- **Formularios de Login/Registro**: Las páginas de Login y Registro existen visualmente, pero no están conectadas a la lógica de autenticación real (actualmente se depende de la autenticación de Replit o es simulada). Se debe implementar el envío de formularios a los endpoints correspondientes o integrar correctamente el flujo OAuth.
- **Perfil de Usuario**: No existe una página para que el usuario vea o edite su perfil, cambie su contraseña o gestione sus preferencias.
- **Configuración**: Falta una sección de configuración de cuenta.

## 3. Funcionalidades de E-commerce (Marketplace y Servicios)

- **Pasarela de Pagos**: Las páginas de Marketplace y Servicios muestran precios, pero no hay integración con ninguna pasarela de pago (Stripe, PayPal, etc.) para procesar transacciones reales.
- **Carrito de Compras**: No hay funcionalidad de carrito ni proceso de checkout.
- **Acceso a Contenido Premium**: Lógica para restringir el acceso a cursos o plantillas compradas.

## 4. Funcionalidades Sociales y de Comunidad

- **Biblioteca (Library)**: La página existe pero está vacía. Se debe implementar la lógica para que los usuarios puedan guardar recursos, cursos o guías en su biblioteca personal.
- **Comentarios/Reseñas**: No hay sistema de comentarios en guías, cursos o productos del marketplace.

## 5. Administración

- **Panel de Admin**: Se necesita un panel para gestionar usuarios, contenidos (guías, cursos, herramientas) y ver estadísticas de uso o ventas.

## 6. Mejoras Generales

- **Búsqueda y Filtrado**: Las listas de recursos (guías, herramientas, etc.) no tienen funcionalidad de búsqueda ni filtros por categoría o etiquetas.
- **SEO y Metadatos**: Asegurar que todas las páginas dinámicas tengan los metadatos correctos para SEO.

## Estado Actual de "Favoritos"

La funcionalidad de **Favoritos** es la única que parece estar parcialmente integrada con el backend (`/api/favorites`), permitiendo guardar y eliminar items. Sin embargo, depende de que la autenticación esté funcionando correctamente.
