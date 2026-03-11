import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';
import { SystemService } from './system.service';

@Controller()
export class SystemController {
  constructor(private readonly systemService: SystemService) {}

  @MessagePattern(NATS_PATTERNS.SYSTEM_CREATE)
  create(@Payload() data: any) {
    return this.systemService.create(data);
  }

  @MessagePattern(NATS_PATTERNS.SYSTEM_FIND_ALL)
  findAll() {
    return this.systemService.findAll();
  }

  @MessagePattern(NATS_PATTERNS.SYSTEM_FIND_ONE)
  findOne(@Payload() data: { id: number }) {
    return this.systemService.findOne(data.id);
  }

  @MessagePattern(NATS_PATTERNS.SYSTEM_UPDATE)
  update(@Payload() data: any) {
    const { id, ...updateData } = data;
    return this.systemService.update(id, updateData);
  }

  @MessagePattern(NATS_PATTERNS.SYSTEM_DELETE)
  delete(@Payload() data: { id: number }) {
    return this.systemService.softDelete(data.id);
  }

  @MessagePattern(NATS_PATTERNS.HEALTH_SYSTEM)
  healthCheck() {
    return { status: 'ok', service: 'system-service', timestamp: new Date().toISOString() };
  }
}
