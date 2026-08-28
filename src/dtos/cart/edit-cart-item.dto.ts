import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '../../docs/api-property.decorator';
import { CART_ERRORS } from '../../errors';

export class EditCartItemDto {
  @ApiProperty({
    type: 'integer',
    description: 'New quantity for the line. 0 removes it from the cart.',
    example: 3,
  })
  @Type(() => Number)
  @IsInt({ message: CART_ERRORS.INVALID_QUANTITY })
  @Min(0, { message: CART_ERRORS.INVALID_QUANTITY })
  quantity: number;
}
