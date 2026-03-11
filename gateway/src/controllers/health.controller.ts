import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';
import { firstValueFrom, timeout, catchError, of } from 'rxjs';

@Controller('health')
export class HealthController {
  constructor(@Inject('NATS_SERVICE') private readonly client: ClientProxy) {}

  @Get()
  async check() {
    const timeoutMs = 5000;

    const [auth, user, system, audit] = await Promise.all([
      firstValueFrom(
        this.client.send(NATS_PATTERNS.HEALTH_AUTH, {}).pipe(
          timeout(timeoutMs),
          catchError(() => of({ status: 'down', service: 'auth-service', timestamp: new Date().toISOString() })),
        ),
      ),
      firstValueFrom(
        this.client.send(NATS_PATTERNS.HEALTH_USER, {}).pipe(
          timeout(timeoutMs),
          catchError(() => of({ status: 'down', service: 'user-service', timestamp: new Date().toISOString() })),
        ),
      ),
      firstValueFrom(
        this.client.send(NATS_PATTERNS.HEALTH_SYSTEM, {}).pipe(
          timeout(timeoutMs),
          catchError(() => of({ status: 'down', service: 'system-service', timestamp: new Date().toISOString() })),
        ),
      ),
      firstValueFrom(
        this.client.send(NATS_PATTERNS.HEALTH_AUDIT, {}).pipe(
          timeout(timeoutMs),
          catchError(() => of({ status: 'down', service: 'audit-service', timestamp: new Date().toISOString() })),
        ),
      ),
    ]);

    const services = { auth, user, system, audit };
    const allOk = Object.values(services).every((s: any) => s.status === 'ok');

    return {
      status: allOk ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      services,
    };
  }
}
