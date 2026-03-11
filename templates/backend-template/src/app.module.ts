import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { AuthGuardProvider } from './guards/auth.guard';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { UsersModule } from './modules/users/users.module';
import { SettingsModule } from './modules/settings/settings.module';

@Module({
  imports: [DashboardModule, UsersModule, SettingsModule],
  providers: [PrismaService, AuthGuardProvider],
})
export class AppModule {}
