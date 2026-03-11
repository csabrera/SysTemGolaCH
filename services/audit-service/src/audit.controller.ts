import { Controller } from '@nestjs/common';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';
import { AuditService } from './audit.service';

@Controller()
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @EventPattern(NATS_PATTERNS.AUDIT_LOG)
  logEvent(@Payload() data: {
    userId: number;
    action: string;
    entity: string;
    entityId?: number;
    details?: string;
    ipAddress?: string;
    systemId?: number;
  }) {
    return this.auditService.log(data);
  }

  @MessagePattern(NATS_PATTERNS.AUDIT_FIND_ALL)
  findAll(@Payload() filters: { userId?: number; entity?: string; systemId?: number }) {
    return this.auditService.findAll(filters);
  }

  @MessagePattern(NATS_PATTERNS.HEALTH_AUDIT)
  healthCheck() {
    return { status: 'ok', service: 'audit-service', timestamp: new Date().toISOString() };
  }
}
