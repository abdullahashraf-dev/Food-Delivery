import { Router } from 'express';
import { cartController } from '../controllers';

const cartRoutes: Router = Router();

cartRoutes.get('/', cartController.viewCart);
cartRoutes.post('/items', cartController.addItem);
cartRoutes.patch('/items/:id', cartController.editItem);
cartRoutes.delete('/items/:id', cartController.removeItem);
cartRoutes.delete('/', cartController.clearCart);

export { cartRoutes };
