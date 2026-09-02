import { Router } from 'express';
import { healthController } from '../controllers';
import { registry } from '../docs/registry';
import { ErrorResponseDto, LivenessDataDto, ReadinessDataDto, successResponse } from '../dtos';

const healthRoutes = Router();

registry.registerPath({
  method: 'get',
  path: '/health',
  tags: ['Health'],
  summary: 'Liveness',
  description: 'Process is up.',
  responses: {
    200: {
      description: 'Service is alive',
      content: { 'application/json': { schema: successResponse(LivenessDataDto) } },
    },
  },
});

healthRoutes.get('/', healthController.getLiveness);

registry.registerPath({
  method: 'get',
  path: '/health/ready',
  tags: ['Health'],
  summary: 'Readiness',
  description: 'Process and database are ready.',
  responses: {
    200: {
      description: 'Service is ready',
      content: { 'application/json': { schema: successResponse(ReadinessDataDto) } },
    },
    503: {
      description: 'Database is down',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

healthRoutes.get('/ready', healthController.getReadiness);

export { healthRoutes };
