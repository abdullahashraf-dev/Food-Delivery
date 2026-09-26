import '../../docs/extend-zod';
import { z } from 'zod';
import { ADDRESS_ERRORS } from '../../errors';

const requiredText = (message: string, max: number) =>
  z.string({ error: message }).min(1, message).max(max, message);

const optionalText = (message: string, max: number) =>
  requiredText(message, max).nullable().optional();

export const addressBodyFields = {
  label: optionalText(ADDRESS_ERRORS.INVALID_LABEL, 50).openapi({ example: 'Home' }),
  city: requiredText(ADDRESS_ERRORS.INVALID_CITY, 255).openapi({ example: 'Ramallah' }),
  area: requiredText(ADDRESS_ERRORS.INVALID_AREA, 255).openapi({ example: 'Al-Masyoun' }),
  street: requiredText(ADDRESS_ERRORS.INVALID_STREET, 1000).openapi({ example: 'Main Street' }),
  building: optionalText(ADDRESS_ERRORS.INVALID_BUILDING, 50).openapi({ example: '12' }),
  floor: optionalText(ADDRESS_ERRORS.INVALID_FLOOR, 50).openapi({ example: '3' }),
  isDefault: z.boolean().optional().openapi({ example: true }),
};

export const addressUpdateFields = {
  label: addressBodyFields.label,
  city: addressBodyFields.city.optional(),
  area: addressBodyFields.area.optional(),
  street: addressBodyFields.street.optional(),
  building: addressBodyFields.building,
  floor: addressBodyFields.floor,
  isDefault: addressBodyFields.isDefault,
};
