import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';
import { DeveloperService } from './developer.service';

@Controller()
export class DeveloperController {
  constructor(private readonly developerService: DeveloperService) {}

  @MessagePattern(NATS_PATTERNS.DEVELOPER_CREATE)
  create(@Payload() data: any) {
    return this.developerService.create(data);
  }

  @MessagePattern(NATS_PATTERNS.DEVELOPER_FIND_ALL)
  findAll() {
    return this.developerService.findAll();
  }

  @MessagePattern(NATS_PATTERNS.DEVELOPER_FIND_ONE)
  findOne(@Payload() data: { id: number }) {
    return this.developerService.findOne(data.id);
  }

  @MessagePattern(NATS_PATTERNS.DEVELOPER_UPDATE)
  update(@Payload() data: any) {
    const { id, ...updateData } = data;
    return this.developerService.update(id, updateData);
  }

  @MessagePattern(NATS_PATTERNS.DEVELOPER_DELETE)
  delete(@Payload() data: { id: number }) {
    return this.developerService.softDelete(data.id);
  }

  @MessagePattern(NATS_PATTERNS.DEVELOPER_ASSIGN_SYSTEM)
  assignSystem(@Payload() data: any) {
    return this.developerService.assignSystem(data);
  }

  @MessagePattern(NATS_PATTERNS.DEVELOPER_UNASSIGN_SYSTEM)
  unassignSystem(@Payload() data: any) {
    return this.developerService.unassignSystem(data);
  }

  @MessagePattern(NATS_PATTERNS.DEVELOPER_FIND_BY_SYSTEM)
  findBySystem(@Payload() data: { systemId: number }) {
    return this.developerService.findBySystem(data.systemId);
  }
}
