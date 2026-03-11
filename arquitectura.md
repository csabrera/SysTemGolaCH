# SysTemGolaCH - Arquitectura

## Estructura del Monorepo

```
SysTemGolaCH/
├── docker-compose.yml
├── .env / .env.example
├── package.json (raiz - npm workspaces)
├── shared/                      (DTOs, interfaces, constantes)
├── gateway/                     (API Gateway NestJS - puerto 4000)
├── services/
│   ├── auth-service/            (puerto 4001)
│   ├── user-service/            (puerto 4002)
│   ├── system-service/          (puerto 4003)
│   └── audit-service/           (puerto 4004)
├── frontend/                    (Next.js - puerto 3000)
├── templates/
│   ├── backend-template/
│   └── frontend-template/
├── sistemas/                    (sistemas creados dinamicamente)
│   └── {slug}/
│       ├── backend/
│       ├── frontend/
│       └── docker-compose.yml
└── nginx/                       (proxy reverso)
```

## Microservicios

| Servicio | Puerto | Responsabilidad |
|----------|--------|-----------------|
| Gateway | 4000 | Enruta peticiones via NATS |
| Auth Service | 4001 | Login, JWT, cambio clave, seed super admin |
| User Service | 4002 | CRUD usuarios, roles, asignacion sistemas |
| System Service | 4003 | CRUD sistemas, creacion schemas, scaffolding |
| Audit Service | 4004 | Logs de auditoria |
| Frontend | 3000 | UI principal |
| NATS | 4222 | Message broker |
| PostgreSQL | 5432 | Base de datos |

## Sistemas Creados (puertos dinamicos)
- Frontend sistema: 5001, 5002, 5003...
- Backend sistema: 6001, 6002, 6003...

## Multi-Tenancy
- Enfoque: Schema por sistema en PostgreSQL
- Schema `public`: usuarios centralizados, roles, sistemas, audit_logs
- Schema `{slug}`: tablas de negocio del sistema especifico
- Prisma 7 con multi-schema nativo

## URLs Produccion (Hibrido)
- systemgolach.com -> Login
- systemgolach.com/admin -> Dashboard super admin
- systemgolach.com/s/{slug} -> Dashboard sistema

## Autenticacion
- JWT access token (8h expiracion)
- Login: tipo documento + nro documento + clave
- Primer login: cambio clave -> completar datos -> redirect

## Diagrama de Comunicacion

```
Nginx/Traefik
     |
  ┌──┴──┐
  │Front│  <->  Gateway  <->  NATS  <->  [Auth, User, System, Audit]
  └─────┘                              |
                                   PostgreSQL (schemas)
```
