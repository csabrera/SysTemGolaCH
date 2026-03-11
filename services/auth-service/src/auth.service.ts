import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { PrismaService } from './prisma.service';
import { NATS_PATTERNS } from '@systemgolach/shared';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    @Inject('NATS_SERVICE') private readonly natsClient: ClientProxy,
  ) {}

  async onModuleInit() {
    // Prisma se conecta automaticamente
  }

  async login(data: { documentType: string; documentNumber: string; password: string }) {
    const user = await this.prisma.user.findFirst({
      where: {
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        isActive: true,
      },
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
      throw new RpcException('Credenciales incorrectas');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      throw new RpcException('Credenciales incorrectas');
    }

    const payload = {
      sub: user.id,
      documentType: user.documentType,
      documentNumber: user.documentNumber,
      firstName: user.firstName,
      lastName: user.lastName,
      mustChangePassword: user.mustChangePassword,
      roles: user.userSystemRoles.map((usr) => ({
        role: usr.role.name,
        systemId: usr.systemId,
        systemSlug: usr.system?.slug,
      })),
    };

    const token = this.jwtService.sign(payload);

    this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
      userId: user.id,
      action: 'LOGIN',
      entity: 'users',
      entityId: user.id,
      details: `Login exitoso: ${user.documentType} ${user.documentNumber}`,
    });

    return {
      token,
      user: {
        id: user.id,
        documentType: user.documentType,
        documentNumber: user.documentNumber,
        firstName: user.firstName,
        lastName: user.lastName,
        motherLastName: user.motherLastName,
        phone: user.phone,
        email: user.email,
        mustChangePassword: user.mustChangePassword,
        themePreference: user.themePreference,
        roles: payload.roles,
      },
    };
  }

  async changePassword(data: { userId: number; newPassword: string; confirmPassword: string }) {
    if (data.newPassword !== data.confirmPassword) {
      throw new RpcException('Las claves no coinciden');
    }

    const hashedPassword = await bcrypt.hash(data.newPassword, 10);

    const user = await this.prisma.user.update({
      where: { id: data.userId },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
      },
    });

    this.natsClient.emit(NATS_PATTERNS.AUDIT_LOG, {
      userId: user.id,
      action: 'CAMBIO_CLAVE',
      entity: 'users',
      entityId: user.id,
      details: 'Cambio de clave realizado',
    });

    return {
      message: 'Clave actualizada correctamente',
      userId: user.id,
    };
  }

  async verifyToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      return { valid: true, payload };
    } catch {
      throw new RpcException('Token invalido o expirado');
    }
  }
}
