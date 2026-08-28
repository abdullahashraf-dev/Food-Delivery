import { healthController } from '../controllers';
import { documentedRouter } from './documented-router';

const { router: healthRoutes, route } = documentedRouter('/health');

route({
  method: 'get',
  path: '/',
  tag: 'Health',
  summary: 'Liveness',
  description: 'Process is up.',
  responses: { 200: { description: 'Service is alive', message: true } },
  handler: healthController.getLiveness,
});

route({
  method: 'get',
  path: '/ready',
  tag: 'Health',
  summary: 'Readiness',
  description: 'Process and database are ready.',
  responses: {
    200: { description: 'Service is ready', message: true },
    503: { description: 'Database is down' },
  },
  handler: healthController.getReadiness,
});

export { healthRoutes };
