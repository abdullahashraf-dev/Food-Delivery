import { AppDataSource } from '../database/data-source';

export class HealthRepository {
  async ping(): Promise<boolean> {
    if (!AppDataSource.isInitialized) {
      return false;
    }

    try {
      await AppDataSource.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }
}

export const healthRepository = new HealthRepository();
