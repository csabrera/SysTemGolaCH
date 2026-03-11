import { Injectable } from '@nestjs/common';

@Injectable()
export class DashboardService {
  async getMetrics(user: any) {
    // Metricas genericas - el desarrollador las personaliza
    return {
      systemSlug: process.env.SYSTEM_SLUG || 'sistema',
      user: {
        id: user.sub,
        name: `${user.firstName} ${user.lastName}`,
      },
      metrics: {
        // Placeholder: el desarrollador agrega metricas de negocio aqui
        message: 'Dashboard del sistema. Personalizar metricas segun necesidad.',
      },
    };
  }
}
