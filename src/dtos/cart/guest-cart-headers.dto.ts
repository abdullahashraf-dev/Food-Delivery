import { IsOptional, IsUUID } from 'class-validator';
import { ApiProperty } from '../../docs/api-property.decorator';
import { CART_ERRORS } from '../../errors';

export const GUEST_CART_TOKEN_HEADER = 'x-guest-cart-token';

export class GuestCartHeadersDto {
  @ApiProperty({
    type: 'string',
    format: 'uuid',
    description: 'Guest cart token identifying the cart',
    example: '3f1a0f2c-0f6f-4f7a-9a1a-4d2f6b8c1e90',
  })
  @IsUUID('4', { message: CART_ERRORS.GUEST_TOKEN_INVALID })
  guestToken: string;
}

export class OptionalGuestCartHeadersDto {
  @ApiProperty({
    type: 'string',
    format: 'uuid',
    description: 'Guest cart token identifying the cart',
    example: '3f1a0f2c-0f6f-4f7a-9a1a-4d2f6b8c1e90',
  })
  @IsOptional()
  @IsUUID('4', { message: CART_ERRORS.GUEST_TOKEN_INVALID })
  guestToken?: string;
}
