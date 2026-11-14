import { RoleName, UserTypeName } from '../enums';
import { AppError, AUTH_ERRORS } from '../errors';
import { User } from '../models';
import { comparePassword } from '../shared';
import {
  getAccessExpiresInSeconds,
  parseUserIdFromSub,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../shared/jwt';
import { LoginInput, RefreshInput, RestaurantAdminSession } from '../types/auth';
import { refreshTokenService } from './refresh-token.service';
import { restaurantService } from './restaurant/restaurant.service';
import { userService } from './user.service';

export class RestaurantAuthService {
  async login(input: LoginInput): Promise<RestaurantAdminSession> {
    const user = await userService.getUserByPhone(input.phoneNumber);
    await this.checkInvalidPassword(input.password, user.password);
    this.checkIsRestaurantAdmin(user);

    return this.issueRestaurantAdminSession(user.userId);
  }

  async refresh(input: RefreshInput): Promise<RestaurantAdminSession> {
    const userId = this.getRefreshUserId(input.refreshToken);
    await refreshTokenService.consumeRefreshToken(input.refreshToken);
    const user = await userService.getUserById(userId);
    this.checkIsRestaurantAdmin(user);

    return this.issueRestaurantAdminSession(user.userId);
  }

  async logout(input: RefreshInput): Promise<void> {
    const userId = this.getRefreshUserId(input.refreshToken);
    await refreshTokenService.revokePresentedToken(userId, input.refreshToken);
  }

  async getRestaurantAdminByUserId(userId: number): Promise<User> {
    const user = await userService.getUserById(userId);
    this.checkIsRestaurantAdmin(user);

    return user;
  }

  private async issueRestaurantAdminSession(userId: number): Promise<RestaurantAdminSession> {
    const restaurant = await restaurantService.getByUserId(userId);
    const accessToken = signAccessToken({ userId, role: RoleName.RESTAURANT_ADMIN });
    const refreshToken = signRefreshToken(userId);
    await refreshTokenService.insertRefreshToken(userId, refreshToken);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: getAccessExpiresInSeconds(),
      restaurantId: restaurant.restaurantId,
    };
  }

  private checkIsRestaurantAdmin(user: User | null): asserts user is User {
    if (!user || user.userType?.name !== UserTypeName.RESTAURANT_USER) {
      throw AppError.unauthorized(AUTH_ERRORS.INVALID_CREDENTIALS);
    }
  }

  private async checkInvalidPassword(password: string, hashedPassword: string): Promise<void> {
    const matches = await comparePassword(password, hashedPassword);

    if (!matches) {
      throw AppError.unauthorized(AUTH_ERRORS.INVALID_CREDENTIALS);
    }
  }

  private getRefreshUserId(token: string): number {
    try {
      return parseUserIdFromSub(verifyRefreshToken(token).sub);
    } catch {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    }
  }
}

export const restaurantAuthService = new RestaurantAuthService();
