# Guia de Despliegue - SysTemGolaCH

## Requisitos del servidor

- Docker >= 24.0
- Docker Compose >= 2.20
- Dominio apuntando al servidor (A record)
- Puertos 80 y 443 abiertos

## Despliegue inicial

### 1. Clonar repositorio

```bash
git clone <repo-url> /opt/systemgolach
cd /opt/systemgolach
```

### 2. Configurar variables de entorno

```bash
cp .env.prod.example .env.prod
nano .env.prod  # Editar con valores reales
```

Campos criticos a cambiar:
- `POSTGRES_PASSWORD`: password seguro para PostgreSQL
- `JWT_SECRET`: string aleatorio de 64+ caracteres
- `SUPER_ADMIN_*`: datos del super administrador
- `CORS_ORIGINS`: dominio(s) de produccion

### 3. Obtener certificado SSL (primera vez)

```bash
# Levantar solo nginx temporalmente para el challenge
docker compose -f docker-compose.prod.yml up -d nginx

# Obtener certificado
docker run --rm \
  -v systemgolach_certbot_conf:/etc/letsencrypt \
  -v systemgolach_certbot_www:/var/www/certbot \
  certbot/certbot certonly \
  --webroot --webroot-path=/var/www/certbot \
  -d systemgolach.com -d www.systemgolach.com \
  --email admin@systemgolach.com --agree-tos --no-eff-email

# Detener nginx temporal
docker compose -f docker-compose.prod.yml down
```

### 4. Levantar todos los servicios

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

### 5. Ejecutar migraciones

```bash
docker exec stg-auth npx prisma migrate deploy
```

### 6. Verificar

```bash
# Health check general
curl https://systemgolach.com/api/health

# Verificar servicios
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs --tail=20
```

## Operaciones comunes

### Actualizar codigo

```bash
git pull
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

### Ver logs

```bash
# Todos los servicios
docker compose -f docker-compose.prod.yml logs -f

# Servicio especifico
docker compose -f docker-compose.prod.yml logs -f auth-service
```

### Renovar certificado SSL

La renovacion es automatica via el contenedor certbot. Para forzar:

```bash
docker exec stg-certbot certbot renew --force-renewal
docker exec stg-nginx nginx -s reload
```

### Agregar sistema scaffoldeado

```bash
# 1. Ejecutar scaffold
./scripts/scaffold-system.sh inventario "Sistema de Inventario" 6001 5001

# 2. Levantar el sistema
cd sistemas/inventario && docker compose up -d --build

# 3. Recargar nginx para incluir nuevo upstream
docker exec stg-nginx nginx -s reload
```

### Backup de base de datos

```bash
docker exec stg-postgres pg_dump -U ${POSTGRES_USER} ${POSTGRES_DB} > backup_$(date +%Y%m%d).sql
```

### Restaurar backup

```bash
cat backup.sql | docker exec -i stg-postgres psql -U ${POSTGRES_USER} ${POSTGRES_DB}
```

## Monitoreo

- **Health check**: `GET /api/health` retorna estado de todos los microservicios
- **Nginx health**: `GET /nginx-health`
- **NATS monitoring**: puerto 8222 (solo accesible internamente)
- **Logs**: todos los servicios usan NestJS Logger con timestamps estructurados

## Estructura de puertos (solo internos en produccion)

| Servicio       | Puerto interno |
|----------------|---------------|
| PostgreSQL     | 5432          |
| NATS           | 4222          |
| Gateway        | 4000          |
| Frontend       | 3000          |
| Nginx          | 80, 443       |

Los unicos puertos expuestos al exterior son 80 y 443 via Nginx.
