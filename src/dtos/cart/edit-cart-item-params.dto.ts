import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '../../docs/api-property.decorator';
import { CART_ERRORS } from '../../errors';

export class EditCartItemParamsDto {
  @ApiProperty({
    type: 'integer',
    description: 'Menu item id of the cart line to edit',
    example: 1,
  })
  @Type(() => Number)
  @IsInt({ message: CART_ERRORS.INVALID_ITEM_ID })
  @Min(1, { message: CART_ERRORS.INVALID_ITEM_ID })
  itemId: number;
}
