import '../../docs/extend-zod';
import { z } from 'zod';
import { addressUpdateFields } from './address-fields';

export const UpdateAddressDto = z.object(addressUpdateFields).openapi('UpdateAddress');

export type UpdateAddressDto = z.infer<typeof UpdateAddressDto>;
