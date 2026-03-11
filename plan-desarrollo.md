# SysTemGolaCH - Plan de Desarrollo

## Progreso General
- [x] Planificacion y arquitectura
- [x] FASE 1: Fundacion del Proyecto (Sesion 1-2)
- [x] FASE 2: Microservicios Core (Sesion 3-5)
- [x] FASE 3: Frontend Principal (Sesion 6-9)
- [x] FASE 4: Plantilla Base de Sistemas (Sesion 10-11)
- [x] FASE 5: Rol Developer y Modulo Desarrolladores (Sesion 12-13)
- [x] FASE 6: Integracion y Produccion (Sesion 14-16)

---

## FASE 1: Fundacion del Proyecto

### Sesion 1: Setup inicial y Docker
- [x] 1.1 Crear estructura de carpetas del monorepo
- [x] 1.2 Configurar package.json raiz con npm workspaces
- [x] 1.3 Crear docker-compose.yml (PostgreSQL 16, NATS, Nginx)
- [x] 1.4 Crear .env con variables del SUPER_ADMIN (DNI, PASSWORD)
- [x] 1.5 Crear .dockerignore, .gitignore, .env.example
- [x] 1.6 Crear Dockerfiles para cada servicio
- [x] 1.7 Verificar que docker-compose up levante PostgreSQL y NATS

### Sesion 2: Shared package + Gateway
- [x] 2.1 Crear paquete shared/ (DTOs, interfaces, constantes, roles, tipos de documento)
- [x] 2.2 Crear Gateway (NestJS) con conexion a NATS
- [x] 2.3 Configurar rutas base del Gateway (/api/auth, /api/users, /api/systems)
- [x] 2.4 Configurar CORS, validation pipes, global filters
- [x] 2.5 Verificar que el Gateway se conecte a NATS

---

## FASE 2: Microservicios Core

### Sesion 3: Auth Service
- [x] 3.1 Crear auth-service con NestJS + microservicio NATS
- [x] 3.2 Configurar Prisma 7 con driver adapter para PostgreSQL
- [x] 3.3 Crear schema Prisma (User, Role, DocumentType, System, UserSystemRole, AuditLog)
- [x] 3.4 Implementar login (validar tipo doc + nro doc + clave)
- [x] 3.5 Implementar JWT (access token 8h)
- [x] 3.6 Implementar cambio de clave (primer login, mustChangePassword)
- [x] 3.7 Implementar seed del SUPER_ADMIN desde .env
- [ ] 3.8 Tests basicos del servicio

### Sesion 4: User Service
- [x] 4.1 Crear user-service con NestJS + NATS
- [x] 4.2 CRUD de usuarios (crear, actualizar, soft delete con isActive)
- [x] 4.3 Asignacion de roles (SUPER_ADMIN, ADMIN, SYSTEM_ADMIN, SYSTEM_USER)
- [x] 4.4 Asignacion usuario-sistema (tabla user_system_roles)
- [x] 4.5 Completar datos personales (telefono, email, direccion)
- [x] 4.6 Validaciones por tipo de documento (DNI 8 digitos, CE hasta 12, Pasaporte hasta 12)
- [ ] 4.7 Tests basicos (pendiente)

### Sesion 5: System Service + Audit Service
- [x] 5.1 Crear system-service con NestJS + NATS
- [x] 5.2 CRUD de sistemas (nombre, slug, descripcion, responsable)
- [x] 5.3 Logica de creacion de schema en PostgreSQL
- [x] 5.4 Logica de copia de plantilla a sistemas/{slug}/ (script scaffold-system.sh)
- [x] 5.5 Generacion de docker-compose por sistema (script scaffold-system.sh)
- [x] 5.6 Asignacion automatica del responsable como SYSTEM_ADMIN (clave temporal = doc)
- [x] 5.7 Crear audit-service (registro de logs en audit_logs)
- [x] 5.8 Integrar auditoria en auth, user y system services

---

## FASE 3: Frontend Principal

### Sesion 6: Setup Frontend + Login
- [x] 6.1 Crear proyecto Next.js 16 con TailwindCSS 4
- [x] 6.2 Configurar tema oscuro por defecto + toggle claro/oscuro
- [x] 6.3 Configurar layout base, fuentes, colores
- [x] 6.4 Crear pagina de Login profesional
      - Select tipo de documento (DNI, CE, Pasaporte)
      - Input numero de documento (validacion dinamica segun tipo)
      - Input clave
      - Boton de ingreso con loading state
- [x] 6.5 Conectar login con Gateway API
- [x] 6.6 Manejo de JWT en localStorage (token + user)

### Sesion 7: Primer Login (cambio clave + datos)
- [x] 7.1 Pantalla de cambio de clave (2 inputs + validaciones)
- [x] 7.2 Pantalla de completar datos personales
      - Campos prellenados: tipo doc, nro doc, nombres, apellidos
      - Campos nuevos: telefono, email, direccion
- [x] 7.3 Flujo completo: login -> cambio clave -> datos -> redirect
- [x] 7.4 Logica del selector de sistemas (si tiene varios)

### Sesion 8: Dashboard Super Admin
- [x] 8.1 Layout con sidebar (Dashboard, Usuarios, Sistemas, Configuracion)
- [x] 8.2 Header con nombre usuario, toggle tema, cerrar sesion
- [x] 8.3 Pagina Dashboard con widgets:
      - Total sistemas creados
      - Total usuarios
      - Ultimos sistemas creados
      - Ultimos usuarios registrados
      - Estado de sistemas (activo/inactivo)
- [x] 8.4 Responsive design

### Sesion 9: Modulos Usuarios y Sistemas
- [x] 9.1 Pagina Usuarios:
      - Tabla con listado, busqueda, filtros
      - Modal crear usuario
      - Modal editar usuario (+ datos contacto)
      - Soft delete / activar (toggle isActive)
      - Roles visibles en tabla
- [x] 9.2 Pagina Sistemas:
      - Cards con listado de sistemas
      - Modal crear sistema (nombre, slug auto-generado, descripcion)
      - Formulario responsable (tipo doc, nro doc, nombres, apellidos)
      - Modal editar sistema
      - Dar de baja / activar sistema
- [x] 9.3 Guards de ruta por rol (redirect a / si no hay user en AuthContext)

---

## FASE 4: Plantilla Base de Sistemas

### Sesion 10: Backend Template
- [x] 10.1 Crear backend-template/ con NestJS preconfigurado
- [x] 10.2 Modulos base: dashboard, users (del sistema), settings
- [x] 10.3 Guards de autenticacion conectados al auth-service central
- [x] 10.4 Prisma configurado para schema dinamico
- [x] 10.5 Dockerfile del template

### Sesion 11: Frontend Template
- [x] 11.1 Crear frontend-template/ con Next.js + TailwindCSS
- [x] 11.2 Layout con header, tema oscuro/claro
- [x] 11.3 Dashboard base (metricas genericas)
- [x] 11.4 Gestion de usuarios del sistema (via API central)
- [x] 11.5 Pagina de configuracion (placeholder personalizable)
- [x] 11.6 Dockerfile del template
- [x] 11.7 Script que automatiza la copia y personalizacion del template

---

## FASE 5: Rol Developer y Modulo Desarrolladores

### Sesion 12: Backend - Rol y servicio de desarrolladores
- [x] 12.1 Agregar rol DEVELOPER en shared/constants y seed de BD
- [x] 12.2 Extender user-service con DeveloperService + DeveloperController
      - CRUD desarrolladores (registro, editar, soft delete)
      - Asignacion desarrollador-sistema (many-to-many)
      - Buscar desarrolladores por sistema
- [x] 12.3 Agregar NATS patterns para desarrolladores en shared (DEVELOPER_*)
- [x] 12.4 Agregar endpoints en Gateway (controllers/developers.controller.ts)
- [x] 12.5 Integrar scaffold automatico al crear sistema en system-service
      - Ejecutar scaffold-system.sh desde el servicio (solo en modo local/dev)
      - Crear schema PostgreSQL + copiar templates + generar docker-compose
- [x] 12.6 Reusar tabla users con rol DEVELOPER (no tabla separada)
- [x] 12.7 Auditoria de acciones de desarrolladores
- [x] 12.8 Agregar developerId opcional en CreateSystemDto
- [x] 12.9 Al crear sistema, asignar developer con rol DEVELOPER al sistema

### Sesion 13: Frontend - Modulo desarrolladores en admin
- [x] 13.1 Pagina /admin/desarrolladores
      - Cards con listado de desarrolladores del equipo tecnico
      - Modal crear desarrollador (tipo doc, nro doc, nombres, apellidos)
      - Modal editar desarrollador (+ telefono, email)
      - Soft delete / activar
- [x] 13.2 Asignacion de desarrollador al crear sistema
      - Campo "Desarrollador asignado" (select) en modal de crear sistema
      - Lista de desarrolladores activos disponibles
- [x] 13.3 Vista de sistemas asignados por desarrollador
      - Cards muestran sistemas asignados con badges
      - Modal para asignar/desasignar sistemas
      - Desasignar con clic en badge del sistema
- [x] 13.4 Sidebar: item "Desarrolladores" con icono Code2 entre Sistemas y Configuracion
- [x] 13.5 Acceso del desarrollador: login -> redirige a /s/{slug} del sistema asignado
      - AuthContext actualizado para manejar rol DEVELOPER

---

## FASE 6: Integracion y Produccion

### Sesion 14: Integracion completa
- [ ] 14.1 Flujo end-to-end: super admin -> crea sistema + asigna developer -> developer login -> desarrolla -> responsable ve avances
- [x] 14.2 Validacion de token expirado en frontend (AuthContext)
- [x] 14.3 Selector de sistemas funcional
- [x] 14.4 Preferencia de tema guardada en BD
- [ ] 14.5 Testing integracion

### Sesion 15: Nginx y rutas dinamicas
- [x] 15.1 Nginx configuracion para rutas dinamicas /s/{slug}
- [x] 15.2 Estrategia para registrar sistemas nuevos en Nginx automaticamente
- [x] 15.3 Restringir CORS al dominio real en gateway

### Sesion 16: Preparacion produccion
- [x] 16.1 Docker compose de produccion (optimizado)
- [x] 16.2 Variables de entorno para produccion (eliminar fallbacks hardcodeados)
- [x] 16.3 SSL/TLS con Lets Encrypt
- [x] 16.4 Configuracion Nginx produccion con URLs:
      - systemgolach.com -> Login
      - systemgolach.com/admin -> Dashboard super admin
      - systemgolach.com/s/{slug} -> Dashboard sistema
- [x] 16.5 Health checks en servicios NestJS + Docker
- [x] 16.6 Logs estructurados (reemplazar console.log)
- [x] 16.7 Documentacion de despliegue

---

## Post-Fase 6: Mejoras y Correciones

### Sesion 17: Integracion, mejoras UX y fixes
- [x] 17.1 Fix: Prisma 7 no usa --no-engine (eliminado del CLAUDE.md)
- [x] 17.2 Fix: prisma.config.ts carga .env de raiz via dotenv
- [x] 17.3 Fix: main.ts de todos los servicios + gateway cargan .env de raiz via dotenv
- [x] 17.4 Fix: /s/[slug] redirigía a login al refrescar (faltaba isReady guard)
- [x] 17.5 Pagina Usuarios mejorada:
      - Columnas agrupadas: Usuario (avatar+nombre+doc), Contacto (email+tel), Roles y Sistemas
      - Roles con iconos y colores por tipo (Shield para globales, Monitor para sistemas)
      - Badge "Clave temporal" visible cuando mustChangePassword es true
      - Filtros por rol y por estado (activo/inactivo/pendiente clave)
      - Stats en header (total, activos, pendientes)
      - Modal de detalle con info completa al hacer clic en usuario
- [x] 17.6 Restablecer clave de usuario:
      - Backend: NATS pattern USER_RESET_PASSWORD, endpoint POST /api/users/:id/reset-password
      - Resetea clave al numero de documento + mustChangePassword = true
      - Auditoria del reset
      - Frontend: boton con icono llave en tabla + en modal detalle
      - Confirmacion con mensaje explicativo antes de ejecutar

### Pendiente para proxima sesion
- [ ] 14.1 Validacion flujo end-to-end completo (manual)
- [ ] 14.5 Testing integracion
- [ ] 3.8 Tests basicos auth-service
- [ ] 4.7 Tests basicos user-service
