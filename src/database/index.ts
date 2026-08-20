import { AppDataSource } from './data-source';
import { logger } from '../shared/logger';

export const initializeDatabase = async (): Promise<void> => {
  if (AppDataSource.isInitialized) {
    return;
  }

  await AppDataSource.initialize();
  logger.info(
    `PostgreSQL connected (${AppDataSource.options.type}://${envSafeHost()})`,
  );
};

function envSafeHost(): string {
  const options = AppDataSource.options;

  if (options.type !== 'postgres') {
    return options.type;
  }

  return `${options.host}:${options.port}/${options.database}`;
}

export { AppDataSource };
