import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { execFile } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs';
import { PrismaService } from './prisma.service';
import { NATS_PATTERNS, Role, DOCUMENT_VALIDATION, DocumentType } from '@systemgolach/shared';
import { Pool } from 'pg';

const execFileAsync = promisify(execFile);

@Injectable()
export class SystemService {
  private readonly logger = new Logger(SystemService.name);
  private rawPool: Pool;

  constructor(
    private readonly prisma: PrismaService,
    @Inject('NATS_SERVICE') private readonly natsClient: ClientProxy,
  ) {
    this.rawPool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  async create(data: {
    name: string;
    slug: string;
    description?: string;
    responsible: {
      documentType: string;
      documentNumber: string;
      firstName: string;
      lastName: string;
      motherLastName: string;
    };
    developerId?: number;
  }) {
    // Validar slug (solo minusculas, numeros y guiones)
    if (!/^[a-z0-9-]+$/.test(data.slug)) {
      throw new RpcException('El slug solo puede contener minusculas, numeros y guiones');
    }

    // Validar documento del responsable
    const docType = data.responsible.documentType as DocumentType;
    const validation = DOCUMENT_VALIDATION[docType];
    if (!validation) {
      throw new RpcException(`Tipo de documento invalido: ${docType}`);
    }
    if (!validation.pattern.test(data.responsible.documentNumber)) {
      throw new RpcException(validation.description);
    }

    // Verificar que no exista sistema con mismo nombre o slug
    const existingSystem = await this.prisma.system.findFirst({
      where: {
        OR: [{ name: data.name }, { slug: data.slug }],
      },
    });

    if (existingSystem) {
      throw new RpcException('Ya existe un sistema con ese nombre o slug');
    }

    // Buscar o crear responsable
    let responsible = await this.prisma.user.findFirst({
      where: {
        documentType: data.responsible.documentType,
        documentNumber: data.responsible.documentNumber,
      },
    });

    if (!responsible) {
      // Clave temporal = numero de documento
      const hashedPassword = await bcrypt.hash(data.responsible.documentNumber, 10);

      responsible = await this.prisma.user.create({
        data: {
          documentType: data.responsible.documentType,
          documentNumber: data.responsible.documentNumber,
          firstName: data.responsible.firstName,
          lastName: data.responsible.lastName,
          motherLastName: data.responsible.motherLastName,
          password: hashedPassword,
          mustChangePassword: true,
          isActive: true,
          themePreference: 'dark',
        },
      });
    }

    // Crear sistema
    const system = await this.prisma.system.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        responsibleId: responsible.id,
      },
    });

    // Asignar rol SYSTEM_ADMIN al responsable
    const systemAdminRole = await this.prisma.role.findUnique({
      where: { name: Role.SYSTEM_ADMIN },
    });

    await this.prisma.userSystemRole.create({
      data: {
        userId: responsible.id,
        systemId: system.id,
        roleId: systemAdminRole.id,
      },
    });

    // Crear schema en PostgreSQL
    await this.createSchema(data.slug);

    // Asignar desarrollador si se especifica
    let developer = null;
    if (data.developerId) {
      const devUser = await this.prisma.user.findUnique({ where: { id: data.developerId } });
      if (!devUser) {
        throw new RpcException('Desarrollador no encontrado');
      }

      const devRole = await this.prisma.role.findUnique({ where: { name: Role.DEVELOPER } });
      if (devRole) {
        // Verificar que no exista ya la asignacion
        const existingAssignment = await this.prisma.userSystemRole.findFirst({
          where: { userId: data.developerId, systemId: system.id, roleId: devRole.id },
        });

        if (!existingAssignment) {
          await this.prisma.userSystemRole.create({
            data: {
              userId: data.developerId,
              systemId: system.id,
              roleId: devRole.id,
            },
          });
        }

        developer = {
          id: devUser.id,
          firstName: devUser.firstName,
          lastName: devUser.lastName,
          documentNumber: devUser.documentNumber,
        };
      }
    }

    // Scaffold del sistema (copiar templates)
    await this.scaffoldSystem(data.slug, data.name);

    // Registrar auditoria
    this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
      userId: responsible.id,
      action: 'CREAR_SISTEMA',
      entity: 'systems',
      entityId: system.id,
      details: `Sistema "${data.name}" creado con slug "${data.slug}"${developer ? ` - Developer: ${developer.firstName} ${developer.lastName}` : ''}`,
    });

    return {
      ...system,
      responsible: {
        id: responsible.id,
        documentType: responsible.documentType,
        documentNumber: responsible.documentNumber,
        firstName: responsible.firstName,
        lastName: responsible.lastName,
      },
      developer,
    };
  }

  async findAll() {
    return this.prisma.system.findMany({
      include: {
        responsible: {
          select: {
            id: true,
            documentType: true,
            documentNumber: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const system = await this.prisma.system.findUnique({
      where: { id },
      include: {
        responsible: {
          select: {
            id: true,
            documentType: true,
            documentNumber: true,
            firstName: true,
            lastName: true,
            motherLastName: true,
          },
        },
        userSystemRoles: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                documentNumber: true,
              },
            },
            role: true,
          },
        },
      },
    });

    if (!system) {
      throw new RpcException('Sistema no encontrado');
    }

    return system;
  }

  async update(id: number, data: { name?: string; description?: string; isActive?: boolean }) {
    const system = await this.prisma.system.findUnique({ where: { id } });

    if (!system) {
      throw new RpcException('Sistema no encontrado');
    }

    return this.prisma.system.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: number) {
    const system = await this.prisma.system.findUnique({ where: { id } });

    if (!system) {
      throw new RpcException('Sistema no encontrado');
    }

    await this.prisma.system.update({
      where: { id },
      data: { isActive: false },
    });

    return {
      message: 'Sistema desactivado correctamente',
      systemId: id,
    };
  }

  private async createSchema(slug: string) {
    const schemaName = slug.replace(/-/g, '_');
    const client = await this.rawPool.connect();
    try {
      await client.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
      this.logger.log(`Schema "${schemaName}" creado en PostgreSQL`);
    } finally {
      client.release();
    }
  }

  private async scaffoldSystem(slug: string, name: string) {
    // Detectar la raiz del proyecto
    // En dev local: el servicio corre desde la raiz del monorepo
    // En Docker: no se ejecuta el scaffold (no tiene acceso al filesystem del host)
    const possibleRoots = [
      path.resolve(process.cwd()),
      path.resolve(__dirname, '..', '..', '..'),
    ];

    let rootDir: string | null = null;
    for (const candidate of possibleRoots) {
      const scriptPath = path.join(candidate, 'scripts', 'scaffold-system.sh');
      if (fs.existsSync(scriptPath)) {
        rootDir = candidate;
        break;
      }
    }

    if (!rootDir) {
      this.logger.warn(`Script scaffold-system.sh no encontrado. Scaffold manual requerido para "${slug}".`);
      return;
    }

    const systemDir = path.join(rootDir, 'sistemas', slug);
    if (fs.existsSync(systemDir)) {
      this.logger.log(`Directorio sistemas/${slug} ya existe, saltando scaffold.`);
      return;
    }

    const scriptPath = path.join(rootDir, 'scripts', 'scaffold-system.sh');
    try {
      const { stdout, stderr } = await execFileAsync('bash', [scriptPath, slug, name]);
      if (stdout) this.logger.log(stdout);
      if (stderr) this.logger.error(stderr);
      this.logger.log(`Scaffold completado para sistema "${slug}"`);
    } catch (error) {
      this.logger.error(`Error ejecutando scaffold para "${slug}": ${error.message}`);
      // No lanzar error - el sistema ya se creo en BD, el scaffold se puede reintentar manualmente
    }
  }
}
