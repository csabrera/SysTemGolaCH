import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from './prisma.service';
import { Role } from '@systemgolach/shared';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedRoles();
    await this.seedSuperAdmin();
  }

  private async seedRoles() {
    const roles = [
      { name: Role.SUPER_ADMIN, description: 'Administrador general del sistema' },
      { name: Role.ADMIN, description: 'Administrador del dashboard principal' },
      { name: Role.SYSTEM_ADMIN, description: 'Administrador de un sistema especifico' },
      { name: Role.SYSTEM_USER, description: 'Usuario de un sistema especifico' },
      { name: Role.DEVELOPER, description: 'Desarrollador del equipo tecnico' },
    ];

    for (const role of roles) {
      await this.prisma.role.upsert({
        where: { name: role.name },
        update: {},
        create: role,
      });
    }

    this.logger.log('Roles inicializados');
  }

  private async seedSuperAdmin() {
    const docType = process.env.SUPER_ADMIN_DOC_TYPE || 'DNI';
    const docNumber = process.env.SUPER_ADMIN_DOC_NUMBER;
    const password = process.env.SUPER_ADMIN_PASSWORD;
    const firstName = process.env.SUPER_ADMIN_FIRST_NAME || 'Super';
    const lastName = process.env.SUPER_ADMIN_LAST_NAME || 'Admin';
    const motherLastName = process.env.SUPER_ADMIN_MOTHER_LAST_NAME || 'System';

    if (!docNumber || !password) {
      this.logger.warn('Variables SUPER_ADMIN no configuradas, saltando seed');
      return;
    }

    const existingAdmin = await this.prisma.user.findFirst({
      where: {
        documentType: docType,
        documentNumber: docNumber,
      },
    });

    if (existingAdmin) {
      this.logger.log('Super Admin ya existe, saltando seed');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const superAdminRole = await this.prisma.role.findUnique({
      where: { name: Role.SUPER_ADMIN },
    });

    const user = await this.prisma.user.create({
      data: {
        documentType: docType,
        documentNumber: docNumber,
        firstName,
        lastName,
        motherLastName,
        password: hashedPassword,
        mustChangePassword: true,
        isActive: true,
        themePreference: 'dark',
        userSystemRoles: {
          create: {
            roleId: superAdminRole.id,
            systemId: null,
          },
        },
      },
    });

    this.logger.log(`Super Admin creado: ${user.documentType} ${user.documentNumber}`);
  }
}
