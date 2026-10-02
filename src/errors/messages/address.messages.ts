export const ADDRESS_ERRORS = {
  NOT_FOUND: 'Delivery address not found',
  INVALID_ADDRESS_ID: 'Address id must be a positive integer',
  INVALID_CITY: 'City must be between 1 and 255 characters',
  INVALID_AREA: 'Area must be between 1 and 255 characters',
  INVALID_STREET: 'Street must be between 1 and 1000 characters',
  INVALID_LABEL: 'Label must be between 1 and 50 characters',
  INVALID_BUILDING: 'Building must be between 1 and 50 characters',
  INVALID_FLOOR: 'Floor must be between 1 and 50 characters',
  EMPTY_UPDATE: 'At least one address field is required',
  CANNOT_CLEAR_ONLY_DEFAULT: 'Cannot clear the only default address',
} as const;
