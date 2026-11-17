import { EntityManager, IsNull, MoreThan, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { RefreshToken } from '../models';
import { InsertRefreshTokenData } from '../types/refresh-token';

export class RefreshTokenRepository {
  private refreshTokens(manager?: EntityManager): Repository<RefreshToken> {
    return (manager ?? AppDataSource.manager).getRepository(RefreshToken);
  }

  async insertRefreshToken(data: InsertRefreshTokenData): Promise<RefreshToken> {
    const refreshTokens = this.refreshTokens();

    return refreshTokens.save(refreshTokens.create(data));
  }

  async getValidRefreshTokenByHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.refreshTokens().findOne({
      where: {
        tokenHash,
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
    });
  }

  async revokeRefreshToken(refreshTokenId: number): Promise<void> {
    await this.refreshTokens().update({ refreshTokenId }, { revokedAt: new Date() });
  }

  async revokeAllByUserId(userId: number, manager?: EntityManager): Promise<void> {
    await this.refreshTokens(manager).update({ userId, revokedAt: IsNull() }, { revokedAt: new Date() });
  }
}

export const refreshTokenRepository = new RefreshTokenRepository();
