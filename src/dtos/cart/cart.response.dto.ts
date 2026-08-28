import { ApiProperty } from '../../docs/api-property.decorator';
import { CartItemResponseDto } from './cart-item.response.dto';

export class CartResponseDto {
  @ApiProperty({
    type: 'string',
    format: 'uuid',
    nullable: true,
    description: 'Guest cart token',
    example: '3f1a0f2c-0f6f-4f7a-9a1a-4d2f6b8c1e90',
  })
  guestToken: string | null;

  @ApiProperty({
    type: 'integer',
    nullable: true,
    description: 'Restaurant the cart is locked to, null when empty',
    example: 1,
  })
  restaurantId: number | null;

  @ApiProperty({
    type: 'array',
    itemType: () => CartItemResponseDto,
    description: 'Cart lines',
  })
  items: CartItemResponseDto[];

  @ApiProperty({ type: 'number', description: 'Sum of line totals', example: 28.5 })
  subtotal: number;
}
