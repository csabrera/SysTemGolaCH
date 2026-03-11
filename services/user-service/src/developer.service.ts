import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { PrismaService } from './prisma.service';
import { DOCUMENT_VALIDATION, DocumentType, NATS_PATTERNS, Role } from '@systemgolach/shared';

@Injectable()
export class DeveloperService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('NATS_SERVICE') private readonly natsClient: ClientProxy,
  ) {}

  async create(data: {
    documentType: string;
    documentNumber: string;
    firstName: string;
    lastName: string;
    motherLastName: string;
  }) {
    this.validateDocument(data.documentType as DocumentType, data.documentNumber);

    const existing = await this.prisma.user.findFirst({
      where: {
        documentType: data.documentType,
        documentNumber: data.documentNumber,
      },
    });

    if (existing) {
      // Si el usuario existe pero no tiene rol DEVELOPER, asignarselo
      const devRole = await this.getDeveloperRole();
      const hasDevRole = await this.prisma.userSystemRole.findFirst({
        where: { userId: existing.id, roleId: devRole.id, systemId: null },
      });

      if (hasDevRole) {
        throw new RpcException('Ya existe un desarrollador con ese tipo y numero de documento');
      }

      await this.prisma.userSystemRole.create({
        data: { userId: existing.id, roleId: devRole.id, systemId: null },
      });

      this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
        userId: existing.id,
        action: 'ASIGNAR_ROL_DEVELOPER',
        entity: 'users',
        entityId: existing.id,
        details: `Rol DEVELOPER asignado a usuario existente: ${existing.firstName} ${existing.lastName}`,
      });

      return this.findOne(existing.id);
    }

    // Crear usuario nuevo con rol DEVELOPER
    const hashedPassword = await bcrypt.hash(data.documentNumber, 10);
    const devRole = await this.getDeveloperRole();

    const user = await this.prisma.user.create({
      data: {
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        firstName: data.firstName,
        lastName: data.lastName,
        motherLastName: data.motherLastName,
        password: hashedPassword,
        mustChangePassword: true,
        isActive: true,
        themePreference: 'dark',
        userSystemRoles: {
          create: { roleId: devRole.id, systemId: null },
        },
      },
    });

    this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
      userId: user.id,
      action: 'CREAR_DESARROLLADOR',
      entity: 'users',
      entityId: user.id,
      details: `Desarrollador creado: ${user.firstName} ${user.lastName}`,
    });

    return this.findOne(user.id);
  }

  async findAll() {
    const devRole = await this.getDeveloperRole();

    const developers = await this.prisma.user.findMany({
      where: {
        userSystemRoles: {
          some: { roleId: devRole.id, systemId: null },
        },
      },
      include: {
        userSystemRoles: {
          include: { role: true, system: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return developers.map((dev) => this.formatDeveloper(dev));
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        userSystemRoles: {
          include: { role: true, system: true },
        },
      },
    });

    if (!user) {
      throw new RpcException('Desarrollador no encontrado');
    }

    const hasDeveloperRole = user.userSystemRoles.some(
      (usr) => usr.role.name === Role.DEVELOPER && usr.systemId === null,
    );

    if (!hasDeveloperRole) {
      throw new RpcException('El usuario no tiene rol de desarrollador');
    }

    return this.formatDeveloper(user);
  }

  async update(id: number, data: {
    firstName?: string;
    lastName?: string;
    motherLastName?: string;
    phone?: string;
    email?: string;
    isActive?: boolean;
  }) {
    // Verificar que sea desarrollador
    await this.findOne(id);

    const updated = await this.prisma.user.update({
      where: { id },
      data,
      include: {
        userSystemRoles: {
          include: { role: true, system: true },
        },
      },
    });

    return this.formatDeveloper(updated);
  }

  async softDelete(id: number) {
    await this.findOne(id);

    await this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
      userId: id,
      action: 'DESACTIVAR_DESARROLLADOR',
      entity: 'users',
      entityId: id,
      details: `Desarrollador desactivado`,
    });

    return { message: 'Desarrollador desactivado correctamente', developerId: id };
  }

  async assignSystem(data: { developerId: number; systemId: number; isPrimary?: boolean }) {
    await this.findOne(data.developerId);

    const system = await this.prisma.system.findUnique({ where: { id: data.systemId } });
    if (!system) throw new RpcException('Sistema no encontrado');

    const devRole = await this.getDeveloperRole();

    const existing = await this.prisma.userSystemRole.findFirst({
      where: {
        userId: data.developerId,
        systemId: data.systemId,
        roleId: devRole.id,
      },
    });

    if (existing) {
      throw new RpcException('El desarrollador ya esta asignado a este sistema');
    }

    await this.prisma.userSystemRole.create({
      data: {
        userId: data.developerId,
        systemId: data.systemId,
        roleId: devRole.id,
      },
    });

    this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
      userId: data.developerId,
      action: 'ASIGNAR_DEVELOPER_SISTEMA',
      entity: 'systems',
      entityId: data.systemId,
      details: `Desarrollador asignado al sistema "${system.name}"`,
    });

    return {
      message: `Desarrollador asignado al sistema ${system.name}`,
      developerId: data.developerId,
      systemId: data.systemId,
    };
  }

  async unassignSystem(data: { developerId: number; systemId: number }) {
    const devRole = await this.getDeveloperRole();

    const assignment = await this.prisma.userSystemRole.findFirst({
      where: {
        userId: data.developerId,
        systemId: data.systemId,
        roleId: devRole.id,
      },
    });

    if (!assignment) {
      throw new RpcException('El desarrollador no esta asignado a este sistema');
    }

    await this.prisma.userSystemRole.delete({ where: { id: assignment.id } });

    return {
      message: 'Desarrollador desasignado del sistema',
      developerId: data.developerId,
      systemId: data.systemId,
    };
  }

  async findBySystem(systemId: number) {
    const devRole = await this.getDeveloperRole();

    const developers = await this.prisma.user.findMany({
      where: {
        userSystemRoles: {
          some: { roleId: devRole.id, systemId },
        },
      },
      include: {
        userSystemRoles: {
          include: { role: true, system: true },
        },
      },
    });

    return developers.map((dev) => this.formatDeveloper(dev));
  }

  private async getDeveloperRole() {
    const role = await this.prisma.role.findUnique({ where: { name: Role.DEVELOPER } });
    if (!role) {
      throw new RpcException('Rol DEVELOPER no encontrado. Ejecute el seed primero.');
    }
    return role;
  }

  private validateDocument(type: DocumentType, number: string) {
    const validation = DOCUMENT_VALIDATION[type];
    if (!validation) {
      throw new RpcException(`Tipo de documento invalido: ${type}`);
    }
    if (!validation.pattern.test(number)) {
      throw new RpcException(validation.description);
    }
  }

  private formatDeveloper(user: any) {
    const { password, ...rest } = user;
    const assignedSystems = user.userSystemRoles
      .filter((usr: any) => usr.role.name === Role.DEVELOPER && usr.systemId !== null)
      .map((usr: any) => ({
        id: usr.system.id,
        name: usr.system.name,
        slug: usr.system.slug,
      }));

    return {
      ...rest,
      assignedSystems,
    };
  }
}
