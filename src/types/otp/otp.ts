export const OTP_TTL_MS = 2 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_DIGIT_COUNT = 6;
export const OTP_DEV_BYPASS_CODE = '123456';

export type InsertOtpData = {
  userId: number;
  codeHash: string;
  expiresAt: Date;
};

export type CreatedOtp = {
  code: string;
};
