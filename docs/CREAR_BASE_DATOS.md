# Configuración Rápida de Base de Datos

## Opción 1: Crear Base de Datos Local (Recomendado)

Ejecuta este comando (puede pedirte la contraseña de sudo):

```bash
sudo -u postgres psql -c "CREATE DATABASE vibekit;"
```

Luego ejecuta las migraciones:

```bash
npm run db:push
```

## Opción 2: Usar Neon (PostgreSQL Serverless - Gratis)

1. Ve a https://neon.tech y crea una cuenta gratuita
2. Crea un nuevo proyecto
3. Copia la connection string
4. Actualiza el archivo `.env` con tu DATABASE_URL de Neon

Ejemplo:
```
DATABASE_URL="postgresql://usuario:password@ep-xxx.region.aws.neon.tech/vibekit?sslmode=require"
```

5. Ejecuta las migraciones:
```bash
npm run db:push
```

## Opción 3: Usar el Script Automático

Ejecuta:
```bash
./setup-db.sh
```

Este script intentará crear la base de datos automáticamente.

## Verificar que Funciona

Una vez configurada, ejecuta:
```bash
npm run dev
```

El servidor debería iniciar sin errores de base de datos.

