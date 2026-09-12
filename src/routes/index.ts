import { Router } from 'express';
import { cartRoutes } from './cart.routes';
import { healthRoutes } from './health.routes';
import { orderRoutes } from './order.routes';
import { restaurantRoutes } from './restaurant.routes';

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/restaurants', restaurantRoutes);

export { router };
