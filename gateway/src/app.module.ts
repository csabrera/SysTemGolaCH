import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthController } from './controllers/auth.controller';
import { UsersController } from './controllers/users.controller';
import { SystemsController } from './controllers/systems.controller';
import { DevelopersController } from './controllers/developers.controller';
import { HealthController } from './controllers/health.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'NATS_SERVICE',
        transport: Transport.NATS,
        options: {
          servers: [process.env.NATS_URL || 'nats://localhost:4222'],
        },
      },
    ]),
  ],
  controllers: [AuthController, UsersController, SystemsController, DevelopersController, HealthController],
})
export class AppModule {}
