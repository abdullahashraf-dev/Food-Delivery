import '../../docs/extend-zod';
import { z } from 'zod';

export const AddressResponseDto = z
  .object({
    addressId: z.number().int().openapi({ example: 1 }),
    label: z.string().nullable().openapi({ example: 'Home' }),
    city: z.string().openapi({ example: 'Ramallah' }),
    area: z.string().openapi({ example: 'Al-Masyoun' }),
    street: z.string().openapi({ example: 'Main Street' }),
    building: z.string().nullable().openapi({ example: '12' }),
    floor: z.string().nullable().openapi({ example: '3' }),
    isDefault: z.boolean().openapi({ example: true }),
  })
  .openapi('AddressResponse');

export const ListAddressesResponseDto = z
  .object({
    customerId: z.number().int().openapi({ example: 1 }),
    addresses: z.array(AddressResponseDto),
  })
  .openapi('ListAddressesResponse');

export type AddressResponseDto = z.infer<typeof AddressResponseDto>;
export type ListAddressesResponseDto = z.infer<typeof ListAddressesResponseDto>;
