import cors from 'cors';
import express, { Application } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config';
import { errorHandlerMiddleware, notFoundMiddleware } from './middlewares';
import { router } from './routes';

export const createApp = (): Application => {
  const app = express();

  app.use(helmet());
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

  app.use(env.apiPrefix, router);
  app.use(notFoundMiddleware);
  app.use(errorHandlerMiddleware);

  return app;
};
