import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';
import { UserService } from './user.service';

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern(NATS_PATTERNS.USER_CREATE)
  create(@Payload() data: any) {
    return this.userService.create(data);
  }

  @MessagePattern(NATS_PATTERNS.USER_FIND_ALL)
  findAll() {
    return this.userService.findAll();
  }

  @MessagePattern(NATS_PATTERNS.USER_FIND_ONE)
  findOne(@Payload() data: { id: number }) {
    return this.userService.findOne(data.id);
  }

  @MessagePattern(NATS_PATTERNS.USER_UPDATE)
  update(@Payload() data: any) {
    const { id, ...updateData } = data;
    return this.userService.update(id, updateData);
  }

  @MessagePattern(NATS_PATTERNS.USER_DELETE)
  delete(@Payload() data: { id: number }) {
    return this.userService.softDelete(data.id);
  }

  @MessagePattern(NATS_PATTERNS.USER_COMPLETE_PROFILE)
  completeProfile(@Payload() data: any) {
    return this.userService.completeProfile(data);
  }

  @MessagePattern(NATS_PATTERNS.USER_ASSIGN_ROLE)
  assignRole(@Payload() data: any) {
    return this.userService.assignRole(data);
  }

  @MessagePattern(NATS_PATTERNS.USER_ASSIGN_SYSTEM)
  assignSystem(@Payload() data: any) {
    return this.userService.assignSystem(data);
  }

  @MessagePattern(NATS_PATTERNS.USER_UPDATE_THEME)
  updateTheme(@Payload() data: { userId: number; theme: string }) {
    return this.userService.updateTheme(data);
  }

  @MessagePattern(NATS_PATTERNS.USER_RESET_PASSWORD)
  resetPassword(@Payload() data: { userId: number }) {
    return this.userService.resetPassword(data.userId);
  }

  @MessagePattern(NATS_PATTERNS.HEALTH_USER)
  healthCheck() {
    return { status: 'ok', service: 'user-service', timestamp: new Date().toISOString() };
  }
}
