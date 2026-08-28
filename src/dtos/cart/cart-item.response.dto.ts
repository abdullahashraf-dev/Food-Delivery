import { ApiProperty } from '../../docs/api-property.decorator';

export class CartItemResponseDto {
  @ApiProperty({ type: 'integer', description: 'Menu item id', example: 1 })
  itemId: number;

  @ApiProperty({ type: 'string', description: 'Item name', example: 'Smash Burger' })
  name: string;

  @ApiProperty({ type: 'number', description: 'Unit price', example: 9.5 })
  price: number;

  @ApiProperty({ type: 'integer', description: 'Quantity in the cart', example: 3 })
  quantity: number;

  @ApiProperty({ type: 'number', description: 'price * quantity', example: 28.5 })
  totalPrice: number;
}
