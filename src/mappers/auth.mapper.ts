import { AuthSessionResponseDto, RegisterCustomerResponseDto } from '../dtos';
import { AuthSession, RegisterCustomerResult } from '../types/auth';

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
