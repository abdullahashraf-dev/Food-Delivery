import {
  AdminAuthSessionResponseDto,
  AuthSessionResponseDto,
  RegisterCustomerResponseDto,
  RestaurantAuthSessionResponseDto,
} from '../dtos';
import {
  AdminSession,
  AuthSession,
  RegisterCustomerResult,
  RestaurantAdminSession,
} from '../types/auth';

export const toRegisterCustomer = (input: RegisterCustomerResult): RegisterCustomerResponseDto => ({
  customerId: input.customerId,
});

export const toAuthSession = (input: AuthSession): AuthSessionResponseDto => ({
  accessToken: input.accessToken,
  refreshToken: input.refreshToken,
  tokenType: input.tokenType,
  expiresIn: input.expiresIn,
  customerId: input.customerId,
});

export const toRestaurantAuthSession = (
  input: RestaurantAdminSession,
): RestaurantAuthSessionResponseDto => ({
  accessToken: input.accessToken,
  refreshToken: input.refreshToken,
  tokenType: input.tokenType,
  expiresIn: input.expiresIn,
  restaurantId: input.restaurantId,
});

export const toAdminAuthSession = (input: AdminSession): AdminAuthSessionResponseDto => ({
  accessToken: input.accessToken,
  refreshToken: input.refreshToken,
  tokenType: input.tokenType,
  expiresIn: input.expiresIn,
  role: input.role,
});
