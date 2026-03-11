# SysTemGolaCH - Decisiones Tecnicas

## Confirmadas con el usuario

1. **Frontend**: Next.js 16.x (no React puro)
2. **Multi-tenancy**: Schema por sistema en PostgreSQL (no BD separadas)
3. **Scaffolding**: Plantilla base que un desarrollador personaliza despues (opcion B)
4. **Usuarios**: Tabla centralizada en schema public (no duplicados por schema)
5. **Roles fijos** (no granulares):
   - SUPER_ADMIN: todo el sistema principal
   - ADMIN: dashboard principal, gestionar usuarios (sin crear sistemas)
   - SYSTEM_ADMIN: todo dentro de su sistema asignado
   - SYSTEM_USER: acceso limitado a modulos
6. **Super admin**: unico, configurado por .env (solo DNI y clave)
7. **Tipo documento**: DNI (8 digitos), CE (hasta 12 alfanumerico), Pasaporte (hasta 12 alfanumerico)
8. **DNI = campo login = clave temporal** en primer inicio
9. **Soft delete**: campo `isActive` (boolean)
10. **Docker**: backend/frontend central compartido (no contenedores por sistema)
11. **npm** como package manager (no pnpm)
12. **Tema oscuro** por defecto, preferencia guardada en BD
13. **Sin recuperacion de contrasena** en MVP
14. **Sin bloqueo** por intentos fallidos
15. **Sesion**: 8 horas
16. **Clave**: requisitos flexibles por ahora
17. **Idioma**: solo espanol
18. **Logs/auditoria**: tabla audit_logs centralizada
19. **NATS** como message broker
20. **Tipos de rubro**: dinamicos (plantilla base generica para todos)

## Modelo de Datos Principal (schema public)

### Tablas
- users (id, documentType, documentNumber, firstName, lastName, motherLastName, phone, email, address, password, mustChangePassword, isActive, themePreference, createdAt, updatedAt)
- roles (id, name, description)
- systems (id, name, slug, description, responsibleId, isActive, createdAt, updatedAt)
- user_system_roles (id, userId, systemId, roleId)
- audit_logs (id, userId, action, entity, entityId, details, ipAddress, systemId, createdAt)

### Flujo primer login
1. Usuario ingresa: tipo doc + nro doc + clave (= nro doc)
2. Sistema detecta mustChangePassword = true
3. Pantalla cambio clave (2 inputs: nueva clave + confirmar)
4. Si correcto -> pantalla completar datos (prellenados: tipo doc, nro doc, nombres, apellidos) + nuevos (telefono, email, direccion)
5. Si correcto -> verifica sistemas asignados
6. Si 1 sistema -> redirige directo
7. Si varios -> selector de sistemas

### Dashboard Super Admin - Metricas
- Total sistemas creados
- Total usuarios
- Ultimos sistemas creados
- Ultimos usuarios registrados
- Estado de sistemas (activo/inactivo)

### Sidebar Dashboard Principal
- Dashboard (metricas)
- Usuarios (CRUD)
- Sistemas (CRUD + crear)
- Configuracion

### Datos responsable al crear sistema
- Tipo documento (obligatorio)
- Numero documento (obligatorio)
- Nombres (obligatorio)
- Apellido paterno (obligatorio)
- Apellido materno (obligatorio)

### Datos formulario primer login (adicionales)
- Telefono (obligatorio)
- Email (obligatorio)
- Direccion (obligatorio)
