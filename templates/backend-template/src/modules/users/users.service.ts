import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  async getSystemUsers(user: any) {
    // Obtener usuarios del sistema desde el servicio central
    const authUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:4000';
    const systemSlug = process.env.SYSTEM_SLUG;

    try {
      const res = await fetch(`${authUrl}/api/users`, {
        headers: { 'Content-Type': 'application/json' },
      });

      if (!res.ok) return [];

      const users = await res.json();
      // Filtrar usuarios que tienen rol en este sistema
      return Array.isArray(users)
        ? users.filter((u: any) =>
            u.userSystemRoles?.some((r: any) => r.system?.slug === systemSlug)
          )
        : [];
    } catch {
      return [];
    }
  }

  async getProfile(user: any) {
    return {
      id: user.sub,
      documentType: user.documentType,
      documentNumber: user.documentNumber,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: user.roles,
    };
  }
}
