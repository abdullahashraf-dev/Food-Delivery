import winston, { Logger, LoggerOptions } from 'winston';

const loggerOptions: LoggerOptions = {
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error'
    }),
  ],
};

export const logger: Logger = winston.createLogger(loggerOptions);
