import { CartItemResponseDto } from './cart-item.response.dto';

export interface CartResponseDto {
  guestToken: string | null;
  restaurantId: number | null;
  items: CartItemResponseDto[];
  subtotal: number;
}
