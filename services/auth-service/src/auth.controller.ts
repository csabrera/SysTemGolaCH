import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern(NATS_PATTERNS.AUTH_LOGIN)
  login(@Payload() data: { documentType: string; documentNumber: string; password: string }) {
    return this.authService.login(data);
  }

  @MessagePattern(NATS_PATTERNS.AUTH_CHANGE_PASSWORD)
  changePassword(@Payload() data: { userId: number; newPassword: string; confirmPassword: string }) {
    return this.authService.changePassword(data);
  }

  @MessagePattern(NATS_PATTERNS.AUTH_VERIFY_TOKEN)
  verifyToken(@Payload() data: { token: string }) {
    return this.authService.verifyToken(data.token);
  }

  @MessagePattern(NATS_PATTERNS.HEALTH_AUTH)
  healthCheck() {
    return { status: 'ok', service: 'auth-service', timestamp: new Date().toISOString() };
  }
}
