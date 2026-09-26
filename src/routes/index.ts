import { Router } from 'express';
import { addressRoutes } from './address.routes';
import { cartRoutes } from './cart.routes';
import { customerRoutes } from './customer.routes';
import { healthRoutes } from './health.routes';
import { orderRoutes } from './order.routes';
import { paymentMethodRoutes } from './payment-method.routes';
import { restaurantRoutes } from './restaurant.routes';

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/addresses', addressRoutes);
router.use('/cart', cartRoutes);
router.use('/customers', customerRoutes);
router.use('/orders', orderRoutes);
router.use('/payment-methods', paymentMethodRoutes);
router.use('/restaurants', restaurantRoutes);

export { router };

