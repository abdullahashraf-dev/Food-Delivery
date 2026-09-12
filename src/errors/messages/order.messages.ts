export const ORDER_ERRORS = {
  CART_EMPTY: 'Cart is empty',
  INVALID_PAGE: 'Page must be a positive integer',
  INVALID_LIMIT: 'Limit must be an integer between 1 and 100',
  INVALID_STATUS: 'Status must be a valid order status',
  EMPTY_CART: 'Cart is empty',
  MIXED_RESTAURANT: 'Items must belong to the same restaurant',
  ITEMS_UNAVAILABLE: 'One or more items are unavailable',
  INVALID_ORDER_ID: 'Order id must be a positive integer',
  NOT_FOUND: 'Order not found',
} as const;
