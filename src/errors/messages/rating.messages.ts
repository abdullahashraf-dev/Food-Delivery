export const RATING_ERRORS = {
  INVALID_RATING: 'Rating must be an integer between 1 and 5',
  INVALID_COMMENT: 'Comment must be 1000 characters or less',
  ORDER_NOT_DELIVERED: 'Rating is allowed only after the order is delivered',
  ALREADY_RATED: 'This order has already been rated',
} as const;
