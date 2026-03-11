import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Provider } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

@Injectable()
export class AuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    const token = authHeader.split(' ')[1];

    try {
      // Verificar token contra el auth-service central
      const authUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:4000';
      const res = await fetch(`${authUrl}/api/auth/verify-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      if (!res.ok) {
        throw new UnauthorizedException('Token invalido');
      }

      const data = await res.json();
      request.user = data.payload;
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Error al verificar token');
    }
  }
}

export const AuthGuardProvider: Provider = {
  provide: APP_GUARD,
  useClass: AuthGuard,
};
