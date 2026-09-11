import { Router } from 'express';
import { cartRoutes } from './cart.routes';
import { healthRoutes } from './health.routes';
import { orderRoutes } from './order.routes';

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);

export { router };
