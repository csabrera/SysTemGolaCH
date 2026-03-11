# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SysTemGolaCH is a multi-tenant platform for managing business systems. It uses a microservices architecture with NATS as message broker and PostgreSQL with schema-per-tenant isolation. The entire project is in Spanish (UI, variable names in some places, docs).

## Architecture

**Monorepo with npm workspaces** (`shared`, `gateway`, `services/*`, `frontend`). Requires Node >= 20.

- **Gateway** (NestJS, port 4000): HTTP API entry point, proxies all requests to microservices via NATS. Global prefix `/api`. Has controllers for auth, users, and systems. Uses `RpcExceptionFilter` for NATS error handling.
- **Auth Service** (NestJS, port 4001): Login (doc type + doc number + password), JWT (8h), password change, super admin seed from env vars. Has `SeedService` that runs on startup.
- **User Service** (NestJS, port 4002): CRUD users, role assignment, system assignment, profile completion.
- **System Service** (NestJS, port 4003): CRUD systems, creates PostgreSQL schemas per tenant, triggers scaffolding.
- **Audit Service** (NestJS, port 4004): Centralized audit logging.
- **Frontend** (Next.js 16, React 19, port 3000): Main UI with TailwindCSS 4, dark theme default, Lucide React icons.
- **Shared** (`@systemgolach/shared`): DTOs, interfaces, constants (roles, document types, NATS patterns). Must be built (`npm run build -w shared`) before services can consume it. Build is just `tsc`.

**Communication flow**: Nginx -> Frontend/Gateway -> NATS -> Microservices -> PostgreSQL

**Multi-tenancy**: Schema `public` holds users, roles, systems, audit_logs. Each created system gets its own PostgreSQL schema named after its slug.

## Common Commands

```bash
# Start infrastructure (PostgreSQL 16, NATS, Nginx)
docker compose up -d postgres nats

# Start all services with Docker
docker compose up -d

# Dev mode (run individually)
npm run dev:gateway       # Gateway on :4000
npm run dev:auth          # Auth service
npm run dev:user          # User service
npm run dev:system        # System service
npm run dev:audit         # Audit service
npm run dev:frontend      # Frontend on :3000

# Build shared package (required before services can use it)
npm run build -w shared

# Prisma (each service has its own schema and generated client)
cd services/auth-service && npx prisma migrate dev
cd services/auth-service && npx prisma generate

# Scaffold a new tenant system from templates
./scripts/scaffold-system.sh <slug> <name> [backend-port] [frontend-port]
```

**No test infrastructure** — there are no test files, Jest/Vitest configs, or test scripts in any workspace. Frontend has ESLint 9 (`eslint.config.mjs`) with `next/core-web-vitals` + `next/typescript`; services/gateway have no linting configured.

## Key Technical Decisions

- **Prisma 7** with `@prisma/adapter-pg` driver adapter, client generated to `services/*/generated/prisma/` (CJS module format via `moduleFormat: "cjs"`, `--no-engine` flag). All four services share an identical `prisma/schema.prisma` defining User, Role, System, UserSystemRole, AuditLog models.
- **Prisma config**: Each service has `prisma.config.ts` alongside its `prisma/schema.prisma`
- **TypeScript strictness varies**: `shared` uses `strict: true`; gateway and all services use loose mode (`strictNullChecks: false`, `noImplicitAny: false`); frontend uses Next.js strict defaults
- **Roles are fixed**: SUPER_ADMIN, ADMIN, SYSTEM_ADMIN, SYSTEM_USER (no granular permissions)
- **Auth**: Login uses document type (DNI, CE, PASAPORTE) + document number + password (not email). First login forces password change + profile completion. Passwords hashed with bcrypt.
- **Soft delete** via `isActive` boolean field (not actual deletion)
- **NATS patterns** defined in `shared/src/constants/nats-patterns.ts` (AUTH_*, USER_*, SYSTEM_*, AUDIT_*) — all inter-service communication uses these string patterns
- **Super admin** is seeded from environment variables on auth-service startup via `SeedService`

## Project Structure Patterns

- Each microservice follows the same NestJS structure: `main.ts`, `*.module.ts`, `*.controller.ts`, `*.service.ts`, `prisma.service.ts`
- Services create a NATS microservice (not HTTP) — they use `@MessagePattern` decorators matching the NATS patterns from shared
- Gateway is the only HTTP server; its controllers use `ClientProxy` to send messages to services via NATS
- Dockerfiles follow the same multi-stage pattern: install deps → copy shared + service → build shared first → build service → run `node dist/main.js`
- Templates in `templates/backend-template/` and `templates/frontend-template/` are copied by the scaffold script to `sistemas/{slug}/`. Templates use `{{SYSTEM_NAME}}` placeholders replaced during scaffolding.

### Frontend Patterns

- Next.js App Router with routes: `/` (login), `/cambiar-clave`, `/completar-datos`, `/seleccionar-sistema`, `/admin/*`, `/s/[slug]`
- Auth state managed via `AuthContext.tsx` (localStorage token, `isReady` flag to prevent redirect flash on refresh) and theme via `ThemeContext.tsx`
- Theming uses CSS variables (`--bg-primary`, `--bg-card`, `--text-primary`, etc.) set via `data-theme` attribute in `globals.css`. Use inline styles with `var(--variable)` for theme-aware colors, and `onMouseEnter`/`onMouseLeave` for hover effects (not Tailwind `hover:` with CSS variables).
- TailwindCSS 4 with PostCSS — `globals.css` starts with `@import "tailwindcss"` (not `@tailwind` directives)
- Reusable UI components in `frontend/src/components/ui/`: Alert, Avatar, Badge, Button, Card, Input, Modal, Select, Spinner, ThemeToggle
- Admin layout: collapsible sidebar (260px expanded / 72px collapsed, persisted in localStorage), `position: fixed` sidebar with dynamic `marginLeft` on main content, responsive via `window.matchMedia("(min-width: 1024px)")`
- Path alias: `@/*` maps to `src/*`

## Environment Variables

Required in `.env` at root (see `.env.example`): `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL`, `JWT_SECRET`, `NATS_URL`, `SUPER_ADMIN_DOC_TYPE`, `SUPER_ADMIN_DOC_NUMBER`, `SUPER_ADMIN_PASSWORD`, `SUPER_ADMIN_FIRST_NAME`, `SUPER_ADMIN_LAST_NAME`, `SUPER_ADMIN_MOTHER_LAST_NAME`.

## Current Status

All phases (1-6) complete. Project is functionally ready for production deployment.

### Completed Features
- **Phase 5**: DEVELOPER role, `/admin/desarrolladores` CRUD, developer-system assignment, auto-scaffold on system creation, developer login redirects to `/s/{slug}`
- **Phase 6**: Token expiration validation + auto-logout, theme persistence in DB, Nginx dynamic routing with SSL/TLS, CORS restriction via env var, health checks (`GET /api/health`), structured logging (NestJS Logger), production docker-compose + DEPLOY.md
- **Post-Phase 6**: Password reset (`POST /api/users/:id/reset-password`), improved users page with grouped info + filters + detail modal, dotenv loading in all services

### Important Dev Notes
- All services load `.env` from monorepo root via dotenv in `main.ts` (must be first import)
- Prisma 7: use `npx prisma generate` (no `--no-engine` flag)
- All pages with auth guards must check `isReady` before redirecting (prevents flash redirect on refresh)
- CORS configured via `CORS_ORIGINS` env var (comma-separated), defaults to `http://localhost:3000`

### Pending
- End-to-end manual validation (14.1)
- Integration testing (14.5)
- Unit tests for auth-service and user-service (3.8, 4.7)
