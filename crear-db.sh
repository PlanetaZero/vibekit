#!/bin/bash
# Script simple para crear la base de datos

echo "🔧 Creando base de datos 'vibekit'..."

# Intentar crear la base de datos
if sudo -u postgres psql -c "CREATE DATABASE vibekit;" 2>/dev/null; then
    echo "✅ Base de datos creada exitosamente"
    echo ""
    echo "🔄 Ejecutando migraciones..."
    npm run db:push
    echo ""
    echo "✅ ¡Listo! Ahora puedes ejecutar: npm run dev"
else
    echo "❌ Error: Necesitas ejecutar este comando manualmente:"
    echo ""
    echo "   sudo -u postgres psql -c \"CREATE DATABASE vibekit;\""
    echo ""
    echo "Luego ejecuta: npm run db:push"
fi


