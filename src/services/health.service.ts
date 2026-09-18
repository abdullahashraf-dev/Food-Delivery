import { healthRepository } from '../repositories/health.repository';

export class HealthService {
  getLiveness() {
    return {
      status: 'ok' as const,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  async getReadiness() {
    const database = await this.checkDatabase();

    return {
      status: database === 'up' ? ('ok' as const) : ('degraded' as const),
      timestamp: new Date().toISOString(),
      checks: {
        database,
      },
    };
  }

  private async checkDatabase(): Promise<'up' | 'down'> {
    const isUp = await healthRepository.ping();
    return isUp ? 'up' : 'down';
  }
}

export const healthService = new HealthService();
