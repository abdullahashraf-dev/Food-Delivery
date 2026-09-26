import '../../docs/extend-zod';
import { z } from 'zod';
import { addressBodyFields } from './address-fields';

export const CreateAddressDto = z
  .object({
    label: addressBodyFields.label,
    city: addressBodyFields.city,
    area: addressBodyFields.area,
    street: addressBodyFields.street,
    building: addressBodyFields.building,
    floor: addressBodyFields.floor,
    isDefault: addressBodyFields.isDefault,
  })
  .openapi('CreateAddress');

export type CreateAddressDto = z.infer<typeof CreateAddressDto>;
