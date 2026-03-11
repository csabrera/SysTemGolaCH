#!/bin/bash
# Script para crear un nuevo sistema a partir de los templates
# Uso: ./scripts/scaffold-system.sh <slug> <nombre> <backend-port> <frontend-port>

set -e

SLUG=$1
NAME=$2
BACKEND_PORT=${3:-6001}
FRONTEND_PORT=${4:-5001}

if [ -z "$SLUG" ] || [ -z "$NAME" ]; then
  echo "Uso: ./scripts/scaffold-system.sh <slug> <nombre> [backend-port] [frontend-port]"
  echo "Ejemplo: ./scripts/scaffold-system.sh inventario 'Sistema de Inventario' 6001 5001"
  exit 1
fi

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SYSTEM_DIR="$ROOT_DIR/sistemas/$SLUG"
SCHEMA_NAME=$(echo "$SLUG" | tr '-' '_')

if [ -d "$SYSTEM_DIR" ]; then
  echo "Error: El directorio sistemas/$SLUG ya existe"
  exit 1
fi

echo "=== Creando sistema: $NAME (slug: $SLUG) ==="

# Crear directorio del sistema
mkdir -p "$SYSTEM_DIR"

# Copiar templates
echo "Copiando backend template..."
cp -r "$ROOT_DIR/templates/backend-template" "$SYSTEM_DIR/backend"

echo "Copiando frontend template..."
cp -r "$ROOT_DIR/templates/frontend-template" "$SYSTEM_DIR/frontend"

# Reemplazar placeholders en frontend
find "$SYSTEM_DIR/frontend" -type f -name "*.tsx" -o -name "*.ts" | while read file; do
  sed -i "s/{{SYSTEM_NAME}}/$NAME/g" "$file" 2>/dev/null || true
done

# Crear .env para el backend del sistema
cat > "$SYSTEM_DIR/backend/.env" << EOF
SYSTEM_SLUG=$SLUG
SYSTEM_SCHEMA=$SCHEMA_NAME
DATABASE_URL=postgresql://stg_admin:stg_secret_2024@localhost:5432/systemgolach
AUTH_SERVICE_URL=http://localhost:4000
PORT=$BACKEND_PORT
EOF

# Crear .env para el frontend del sistema
cat > "$SYSTEM_DIR/frontend/.env" << EOF
NEXT_PUBLIC_API_URL=http://localhost:$BACKEND_PORT/api/s/$SLUG
NEXT_PUBLIC_BASE_PATH=/s/$SLUG
PORT=$FRONTEND_PORT
EOF

# Generar docker-compose del sistema
cat > "$SYSTEM_DIR/docker-compose.yml" << EOF
services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: stg-${SLUG}-backend
    restart: unless-stopped
    ports:
      - '${BACKEND_PORT}:${BACKEND_PORT}'
    environment:
      SYSTEM_SLUG: ${SLUG}
      SYSTEM_SCHEMA: ${SCHEMA_NAME}
      DATABASE_URL: postgresql://\${POSTGRES_USER}:\${POSTGRES_PASSWORD}@postgres:5432/\${POSTGRES_DB}
      AUTH_SERVICE_URL: http://stg-gateway:4000
      PORT: ${BACKEND_PORT}
    networks:
      - systemgolach_default

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: stg-${SLUG}-frontend
    restart: unless-stopped
    ports:
      - '${FRONTEND_PORT}:${FRONTEND_PORT}'
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:${BACKEND_PORT}/api/s/${SLUG}
      NEXT_PUBLIC_BASE_PATH: /s/${SLUG}
      PORT: ${FRONTEND_PORT}
    depends_on:
      - backend
    networks:
      - systemgolach_default

networks:
  systemgolach_default:
    external: true
EOF

# Generar configuracion Nginx para este sistema
NGINX_CONF_DIR="$ROOT_DIR/nginx/conf.d/systems"
mkdir -p "$NGINX_CONF_DIR"

cat > "$NGINX_CONF_DIR/${SLUG}.conf" << EOF
# Configuracion Nginx para sistema: $NAME
upstream system_${SCHEMA_NAME}_frontend {
    server stg-${SLUG}-frontend:${FRONTEND_PORT};
}

upstream system_${SCHEMA_NAME}_backend {
    server stg-${SLUG}-backend:${BACKEND_PORT};
}
EOF

echo ""
echo "=== Sistema '$NAME' creado exitosamente ==="
echo ""
echo "Estructura:"
echo "  sistemas/$SLUG/"
echo "    ├── backend/     (puerto $BACKEND_PORT)"
echo "    ├── frontend/    (puerto $FRONTEND_PORT)"
echo "    └── docker-compose.yml"
echo ""
echo "Nginx:"
echo "  nginx/conf.d/systems/${SLUG}.conf (upstream registrado)"
echo ""
echo "Pasos siguientes:"
echo "  1. cd sistemas/$SLUG/backend && npm install"
echo "  2. cd sistemas/$SLUG/frontend && npm install"
echo "  3. Personalizar modelos en backend/prisma/schema.prisma"
echo "  4. docker compose up -d"
echo "  5. Recargar nginx: docker exec stg-nginx nginx -s reload"
