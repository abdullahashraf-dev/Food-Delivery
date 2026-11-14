import { Router } from 'express';
import { addressRoutes } from './address.routes';
import { cartRoutes } from './cart.routes';
import { customerRoutes } from './customer.routes';
import { healthRoutes } from './health.routes';
import { orderRoutes } from './order.routes';
import { paymentMethodRoutes } from './payment-method.routes';
import { categoryRoutes } from './restaurant/category.routes';
import { menuItemRoutes } from './restaurant/menu-item.routes';
import { menuRoutes } from './restaurant/menu.routes';
import { restaurantRoutes } from './restaurant/restaurant.routes';

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/addresses', addressRoutes);
router.use('/cart', cartRoutes);
router.use('/customers', customerRoutes);
router.use('/orders', orderRoutes);
router.use('/payment-methods', paymentMethodRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/restaurants', menuRoutes);
router.use('/restaurants', categoryRoutes);
router.use('/restaurants', menuItemRoutes);

export { router };

