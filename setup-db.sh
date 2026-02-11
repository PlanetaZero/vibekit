#!/bin/bash

# Script simple para configurar la base de datos de VibeKit

echo "🔧 Configurando base de datos para VibeKit..."

# Verificar si PostgreSQL está corriendo
if ! pg_isready -q; then
    echo "❌ PostgreSQL no está corriendo. Por favor inicia PostgreSQL primero:"
    echo "   sudo systemctl start postgresql"
    exit 1
fi

# Intentar crear la base de datos
echo "📦 Creando base de datos 'vibekit'..."

# Intentar con diferentes métodos
if createdb vibekit 2>/dev/null; then
    echo "✅ Base de datos creada exitosamente"
elif sudo -u postgres createdb vibekit 2>/dev/null; then
    echo "✅ Base de datos creada exitosamente (con sudo)"
else
    echo "⚠️  No se pudo crear la base de datos automáticamente"
    echo ""
    echo "Por favor crea la base de datos manualmente:"
    echo "   sudo -u postgres psql -c 'CREATE DATABASE vibekit;'"
    echo ""
    echo "O si tienes acceso directo:"
    echo "   createdb vibekit"
    exit 1
fi

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    
    # Detectar el usuario de PostgreSQL
    DB_USER=$(whoami)
    
    cat > .env << EOF
# Configuración de Base de Datos
DATABASE_URL="postgresql://${DB_USER}@localhost:5432/vibekit"

# Puerto del servidor
PORT=5000
EOF
    echo "✅ Archivo .env creado con DATABASE_URL"
else
    echo "ℹ️  Archivo .env ya existe, no se sobrescribirá"
fi

# Ejecutar migraciones de Drizzle
echo "🔄 Ejecutando migraciones de base de datos..."
if npm run db:push; then
    echo "✅ Migraciones aplicadas exitosamente"
else
    echo "⚠️  Error al aplicar migraciones. Verifica tu DATABASE_URL en .env"
    exit 1
fi

echo ""
echo "🎉 ¡Configuración completada!"
echo ""
echo "Ahora puedes ejecutar: npm run dev"

