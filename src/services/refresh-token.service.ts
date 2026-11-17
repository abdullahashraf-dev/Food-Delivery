import type { EntityManager } from 'typeorm';
import { AppError, AUTH_ERRORS } from '../errors';
import { refreshTokenRepository } from '../repositories/refresh-token.repository';
import { getRefreshTokenExpiresAt, hashRefreshToken } from '../shared/jwt';

export class RefreshTokenService {
  async insertRefreshToken(userId: number, rawToken: string): Promise<void> {
    await refreshTokenRepository.insertRefreshToken({
      userId,
      tokenHash: hashRefreshToken(rawToken),
      expiresAt: getRefreshTokenExpiresAt(),
    });
  }

  async consumeRefreshToken(rawToken: string): Promise<void> {
    const refreshToken = await refreshTokenRepository.getValidRefreshTokenByHash(hashRefreshToken(rawToken));

    if (!refreshToken) {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    }

    await refreshTokenRepository.revokeRefreshToken(refreshToken.refreshTokenId);
  }

  async revokePresentedToken(userId: number, rawToken: string): Promise<void> {
    const refreshToken = await refreshTokenRepository.getValidRefreshTokenByHash(
      hashRefreshToken(rawToken),
    );

    if (!refreshToken || refreshToken.userId !== userId) {
      return;
    }

    await refreshTokenRepository.revokeRefreshToken(refreshToken.refreshTokenId);
  }

  async revokeAllForUser(userId: number, manager?: EntityManager): Promise<void> {
    await refreshTokenRepository.revokeAllByUserId(userId, manager);
  }
}

export const refreshTokenService = new RefreshTokenService();
