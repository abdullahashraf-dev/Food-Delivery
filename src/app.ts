import './docs/extend-zod';
import cors from 'cors';
import express, { Application } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config';
import { setupSwagger } from './docs/swagger';
import { errorHandlerMiddleware, generalRateLimiter, notFoundMiddleware } from './middlewares';
import { router } from './routes';

export const createApp = (): Application => {
  const app = express();

  app.set('trust proxy', env.trustProxy);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
        },
      },
    }),
  );
  app.use(
    cors({
      origin:
        env.corsOrigin === '*'
          ? true
          : env.corsOrigin.split(',').map((origin) => origin.trim()),
    }),
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  if (!env.isProduction) {
    app.use(morgan('dev'));
  }

  setupSwagger(app);
  app.use(env.apiPrefix, generalRateLimiter, router);
  app.use(notFoundMiddleware);
  app.use(errorHandlerMiddleware);

  return app;
};
