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
import { AdminSession, LoginInput, RefreshInput } from '../types/auth';
import { refreshTokenService } from './refresh-token.service';
import { userService } from './user.service';

const ADMIN_JWT_ROLES = new Set<string>([RoleName.ADMIN, RoleName.SUPER_ADMIN]);

export class AdminAuthService {
  async login(input: LoginInput): Promise<AdminSession> {
    const user = await userService.getUserByPhone(input.phoneNumber);
    await this.checkInvalidPassword(input.password, user.password);
    this.checkIsAdmin(user);

    return this.issueAdminSession(user);
  }

  async refresh(input: RefreshInput): Promise<AdminSession> {
    const userId = this.getRefreshUserId(input.refreshToken);
    await refreshTokenService.consumeRefreshToken(input.refreshToken);
    const user = await userService.getUserById(userId);
    this.checkIsAdmin(user);

    return this.issueAdminSession(user);
  }

  async logout(input: RefreshInput): Promise<void> {
    const userId = this.getRefreshUserId(input.refreshToken);
    await refreshTokenService.revokePresentedToken(userId, input.refreshToken);
  }

  async getAdminByUserId(userId: number): Promise<User> {
    const user = await userService.getUserById(userId);
    this.checkIsAdmin(user);

    return user;
  }

  private async issueAdminSession(user: User): Promise<AdminSession> {
    const role = this.resolveAdminRole(user);
    const accessToken = signAccessToken({ userId: user.userId, role });
    const refreshToken = signRefreshToken(user.userId);
    await refreshTokenService.insertRefreshToken(user.userId, refreshToken);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: getAccessExpiresInSeconds(),
      role,
    };
  }

  private resolveAdminRole(user: User): 'admin' | 'super_admin' {
    const roleNames = new Set((user.roles ?? []).map((role) => role.name));

    if (roleNames.has(RoleName.SUPER_ADMIN)) {
      return RoleName.SUPER_ADMIN;
    }

    if (roleNames.has(RoleName.ADMIN)) {
      return RoleName.ADMIN;
    }

    return RoleName.ADMIN;
  }

  private checkIsAdmin(user: User | null): asserts user is User {
    if (!user || user.userType?.name !== UserTypeName.ADMIN) {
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

export const isAdminJwtRole = (role: string): boolean => ADMIN_JWT_ROLES.has(role);

export const adminAuthService = new AdminAuthService();
