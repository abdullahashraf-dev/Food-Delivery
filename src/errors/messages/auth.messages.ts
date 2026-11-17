export const AUTH_ERRORS = {
  UNAUTHENTICATED: 'Authentication is required',
  INVALID_CREDENTIALS: 'Invalid phone number or password',
  PHONE_ALREADY_REGISTERED: 'Phone number already registered',
  EMAIL_ALREADY_REGISTERED: 'Email already registered',
  PHONE_NOT_VERIFIED: 'Phone number is not verified',
  PHONE_ALREADY_VERIFIED: 'Phone number is already verified',
  REQUEST_NEW_CODE: 'Request a new code',
  INCORRECT_CODE: 'Incorrect verification code',
  USER_NOT_FOUND: 'User not found',
  INVALID_FULL_NAME: 'Full name is required',
  INVALID_PHONE_NUMBER: 'Phone number is required',
  INVALID_PASSWORD: 'Password must be at least 8 characters',
  INVALID_EMAIL: 'Email is invalid',
  INVALID_CUSTOMER_ID: 'Customer id is invalid',
  INVALID_OTP: 'Verification code is invalid',
  INVALID_REFRESH_TOKEN: 'Refresh token is invalid',
} as const;

export const AUTH_MESSAGES = {
  VERIFICATION_CODE_SENT: 'Verification code sent',
  PASSWORD_RESET_CODE_SENT: 'If an account exists for this phone, a reset code was sent',
  LOGIN_CODE_SENT: 'If an account exists for this phone, a login code was sent',
  PASSWORD_UPDATED: 'Password updated',
  LOGGED_OUT: 'Logged out',
} as const;
