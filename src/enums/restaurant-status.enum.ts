export const RestaurantStatus = {
  OPEN: 'open',
  BUSY: 'busy',
  PAUSE: 'pause',
  CLOSED: 'closed',
} as const;

export type RestaurantStatus =
  (typeof RestaurantStatus)[keyof typeof RestaurantStatus];
