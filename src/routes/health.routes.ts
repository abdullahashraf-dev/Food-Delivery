import { Router } from 'express';
import { healthController } from '../controllers';

const healthRoutes: Router = Router();

healthRoutes.get('/', healthController.getLiveness);
healthRoutes.get('/ready', healthController.getReadiness);

export { healthRoutes };
