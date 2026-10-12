export const CART_ERRORS = {
  GUEST_TOKEN_REQUIRED: 'Guest cart token header is required',
  GUEST_TOKEN_INVALID: 'Guest cart token must be a valid UUID',
  CART_NOT_FOUND: 'Cart not found for this guest token',
  ITEM_NOT_IN_CART: 'Item not in cart',
  INVALID_QUANTITY: 'Quantity must be an integer greater than or equal to 0',
  INVALID_ADD_QUANTITY: 'Quantity must be a positive integer',
  INVALID_ITEM_ID: 'Item id must be a positive integer',
  DIFFERENT_RESTAURANT: 'Cart contains items from another restaurant',
  EMPTY_CART: 'Cart is empty',
  ITEM_NOT_AVAILABLE: 'Item is not available',
  ITEM_NOT_FOUND: 'Item not found',
} as const;
