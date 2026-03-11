import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { PrismaService } from './prisma.service';
import { DOCUMENT_VALIDATION, DocumentType, NATS_PATTERNS } from '@systemgolach/shared';

@Injectable()
export class UserService {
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
    roleName?: string;
    systemId?: number;
  }) {
    this.validateDocument(data.documentType as DocumentType, data.documentNumber);

    const existing = await this.prisma.user.findFirst({
      where: {
        documentType: data.documentType,
        documentNumber: data.documentNumber,
      },
    });

    if (existing) {
      throw new RpcException('Ya existe un usuario con ese tipo y numero de documento');
    }

    // Clave temporal = numero de documento
    const hashedPassword = await bcrypt.hash(data.documentNumber, 10);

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
      },
    });

    // Asignar rol si se especifica
    if (data.roleName) {
      const role = await this.prisma.role.findUnique({ where: { name: data.roleName } });
      if (!role) {
        throw new RpcException(`Rol no encontrado: ${data.roleName}`);
      }

      await this.prisma.userSystemRole.create({
        data: {
          userId: user.id,
          roleId: role.id,
          systemId: data.systemId || null,
        },
      });
    }

    this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
      userId: user.id,
      action: 'CREAR_USUARIO',
      entity: 'users',
      entityId: user.id,
      details: `Usuario creado: ${user.firstName} ${user.lastName}${data.roleName ? ` con rol ${data.roleName}` : ''}`,
    });

    // Retornar con roles incluidos
    const created = await this.prisma.user.findUnique({
      where: { id: user.id },
      include: {
        userSystemRoles: {
          include: { role: true, system: true },
        },
      },
    });

    return this.excludePassword(created);
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
      include: {
        userSystemRoles: {
          include: {
            role: true,
            system: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user) => this.excludePassword(user));
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        userSystemRoles: {
          include: {
            role: true,
            system: true,
          },
        },
      },
    });

    if (!user) {
      throw new RpcException('Usuario no encontrado');
    }

    return this.excludePassword(user);
  }

  async update(id: number, data: {
    firstName?: string;
    lastName?: string;
    motherLastName?: string;
    phone?: string;
    email?: string;
    address?: string;
    isActive?: boolean;
  }) {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new RpcException('Usuario no encontrado');
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data,
    });

    return this.excludePassword(updated);
  }

  async softDelete(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new RpcException('Usuario no encontrado');
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
      userId: id,
      action: 'DESACTIVAR_USUARIO',
      entity: 'users',
      entityId: id,
      details: `Usuario ${user.firstName} ${user.lastName} desactivado`,
    });

    return {
      message: 'Usuario desactivado correctamente',
      userId: updated.id,
    };
  }

  async completeProfile(data: {
    userId: number;
    phone: string;
    email: string;
    address: string;
  }) {
    const user = await this.prisma.user.findUnique({
      where: { id: data.userId },
    });

    if (!user) {
      throw new RpcException('Usuario no encontrado');
    }

    const updated = await this.prisma.user.update({
      where: { id: data.userId },
      data: {
        phone: data.phone,
        email: data.email,
        address: data.address,
      },
    });

    return this.excludePassword(updated);
  }

  async assignRole(data: { userId: number; roleId: number }) {
    const user = await this.prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) throw new RpcException('Usuario no encontrado');

    const role = await this.prisma.role.findUnique({ where: { id: data.roleId } });
    if (!role) throw new RpcException('Rol no encontrado');

    const existing = await this.prisma.userSystemRole.findFirst({
      where: {
        userId: data.userId,
        roleId: data.roleId,
        systemId: null,
      },
    });

    if (existing) {
      throw new RpcException('El usuario ya tiene este rol asignado');
    }

    const assignment = await this.prisma.userSystemRole.create({
      data: {
        userId: data.userId,
        roleId: data.roleId,
        systemId: null,
      },
      include: { role: true },
    });

    return {
      message: `Rol ${assignment.role.name} asignado correctamente`,
      assignment,
    };
  }

  async assignSystem(data: { userId: number; systemId: number; roleId: number }) {
    const user = await this.prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) throw new RpcException('Usuario no encontrado');

    const system = await this.prisma.system.findUnique({ where: { id: data.systemId } });
    if (!system) throw new RpcException('Sistema no encontrado');

    const role = await this.prisma.role.findUnique({ where: { id: data.roleId } });
    if (!role) throw new RpcException('Rol no encontrado');

    const existing = await this.prisma.userSystemRole.findFirst({
      where: {
        userId: data.userId,
        systemId: data.systemId,
        roleId: data.roleId,
      },
    });

    if (existing) {
      throw new RpcException('El usuario ya tiene este rol en este sistema');
    }

    const assignment = await this.prisma.userSystemRole.create({
      data: {
        userId: data.userId,
        systemId: data.systemId,
        roleId: data.roleId,
      },
      include: { role: true, system: true },
    });

    return {
      message: `Usuario asignado al sistema ${assignment.system.name} con rol ${assignment.role.name}`,
      assignment,
    };
  }

  async updateTheme(data: { userId: number; theme: string }) {
    if (data.theme !== 'dark' && data.theme !== 'light') {
      throw new RpcException('Tema invalido. Usar "dark" o "light"');
    }

    const user = await this.prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) {
      throw new RpcException('Usuario no encontrado');
    }

    await this.prisma.user.update({
      where: { id: data.userId },
      data: { themePreference: data.theme },
    });

    return { message: 'Tema actualizado', theme: data.theme };
  }

  async resetPassword(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new RpcException('Usuario no encontrado');
    }

    // Resetear clave al numero de documento
    const hashedPassword = await bcrypt.hash(user.documentNumber, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        mustChangePassword: true,
      },
    });

    this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
      userId,
      action: 'RESETEAR_CLAVE',
      entity: 'users',
      entityId: userId,
      details: `Clave reseteada para ${user.firstName} ${user.lastName}`,
    });

    return { message: 'Clave reseteada correctamente. La nueva clave temporal es el numero de documento.' };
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

  private excludePassword(user: any) {
    const { password, ...result } = user;
    return result;
  }
}
