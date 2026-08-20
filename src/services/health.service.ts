import { AppDataSource } from '../database';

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
    if (!AppDataSource.isInitialized) {
      return 'down';
    }

    try {
      await AppDataSource.query('SELECT 1');
      return 'up';
    } catch {
      return 'down';
    }
  }
}

export const healthService = new HealthService();
