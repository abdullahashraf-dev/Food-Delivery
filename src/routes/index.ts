import { Router } from 'express';
import { addressRoutes } from './address.routes';
import { adminRoutes } from './admin.routes';
import { cartRoutes } from './cart.routes';
import { customerRoutes } from './customer.routes';
import { dashboardRoutes } from './dashboard.routes';
import { healthRoutes } from './health.routes';
import { orderRoutes } from './order.routes';
import { paymentMethodRoutes } from './payment-method.routes';
import { customerRestaurantRoutes } from './customer/customer-restaurant.routes';
import { restaurantCategoryRoutes } from './restaurant/restaurant-category.routes';
import { restaurantMenuItemRoutes } from './restaurant/restaurant-menu-item.routes';
import { restaurantMenuRoutes } from './restaurant/restaurant-menu.routes';
import { restaurantRoutes } from './restaurant/restaurant.routes';

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/admin', adminRoutes);
router.use('/addresses', addressRoutes);
router.use('/cart', cartRoutes);
router.use('/customers', customerRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/orders', orderRoutes);
router.use('/payment-methods', paymentMethodRoutes);
router.use('/restaurants', customerRestaurantRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/restaurants', restaurantMenuRoutes);
router.use('/restaurants', restaurantCategoryRoutes);
router.use('/restaurants', restaurantMenuItemRoutes);

export { router };

