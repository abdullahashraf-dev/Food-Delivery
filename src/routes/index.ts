import { Router } from 'express';
import { cartRoutes } from './cart.routes';
import { healthRoutes } from './health.routes';

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/cart', cartRoutes);

export { router };
