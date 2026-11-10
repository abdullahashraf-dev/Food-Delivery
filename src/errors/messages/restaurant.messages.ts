export const RESTAURANT_ERRORS = {
  NOT_FOUND: 'Restaurant not found',
  CLOSED: 'Restaurant is currently closed',
  INVALID_ID: 'Restaurant id must be a positive integer',
  INVALID_MENU_ID: 'Menu id must be a positive integer',
  MENU_NOT_FOUND: 'Menu not found',
  INVALID_NAME: 'Restaurant name is required',
  INVALID_LOGO_URL: 'Logo url is required',
  INVALID_BANNER_URL: 'Banner url is required',
  INVALID_COORDINATES: 'Latitude must be between -90 and 90 and longitude between -180 and 180',
  EMPTY_UPDATE: 'At least one restaurant field is required',
  NOT_OWNER: 'You do not own this restaurant',
} as const;
