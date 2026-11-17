export type RegisterCustomerInput = {
  fullName: string;
  phoneNumber: string;
  password: string;
  email?: string | null;
};

export type RegisterCustomerResult = {
  customerId: number;
};

export type VerifyPhoneInput = {
  customerId: number;
  otp: string;
};

export type LoginInput = {
  phoneNumber: string;
  password: string;
};

export type RefreshInput = {
  refreshToken: string;
};

export type ResendOtpInput = {
  customerId: number;
};

export type ForgotPasswordInput = {
  phoneNumber: string;
};

export type ResetPasswordInput = {
  phoneNumber: string;
  otp: string;
  password: string;
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  customerId: number;
};

export type RestaurantAdminSession = {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  restaurantId: number;
};

export type AdminSession = {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  role: 'admin' | 'super_admin';
};
export type SendLoginOtpInput = {
  phoneNumber: string;
};

export type LoginWithOtpInput = {
  phoneNumber: string;
  otp: string;
};
