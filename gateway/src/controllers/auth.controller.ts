import { Controller, Post, Body, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';

@Controller('auth')
export class AuthController {
  constructor(@Inject('NATS_SERVICE') private readonly client: ClientProxy) {}

  @Post('login')
  login(@Body() loginDto: any) {
    return this.client.send(NATS_PATTERNS.AUTH_LOGIN, loginDto);
  }

  @Post('change-password')
  changePassword(@Body() changePasswordDto: any) {
    return this.client.send(NATS_PATTERNS.AUTH_CHANGE_PASSWORD, changePasswordDto);
  }

  @Post('verify-token')
  verifyToken(@Body() body: { token: string }) {
    return this.client.send(NATS_PATTERNS.AUTH_VERIFY_TOKEN, body);
  }
}
