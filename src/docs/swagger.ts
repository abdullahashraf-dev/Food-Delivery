import { Application, Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { env } from '../config';
import '../routes';
import { buildOpenApiDocument } from './openapi';

export const setupSwagger = (app: Application): void => {
  const docsPath = `${env.apiPrefix}/docs`;
  const openApiDocument = buildOpenApiDocument();

  app.get(`${docsPath}.json`, (_req: Request, res: Response) => {
    res.json(openApiDocument);
  });

  app.use(
    docsPath,
    swaggerUi.serve,
    swaggerUi.setup(openApiDocument, {
      customSiteTitle: 'Food Delivery API',
      swaggerOptions: {
        persistAuthorization: true,
      },
    }),
  );
};
