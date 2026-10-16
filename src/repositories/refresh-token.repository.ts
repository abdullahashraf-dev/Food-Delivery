import { IsNull, MoreThan, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { RefreshToken } from '../models';
import { InsertRefreshTokenData } from '../types/refresh-token';

export class RefreshTokenRepository {
  private get refreshTokens(): Repository<RefreshToken> {
    return AppDataSource.getRepository(RefreshToken);
  }

  async insertRefreshToken(data: InsertRefreshTokenData): Promise<RefreshToken> {
    return this.refreshTokens.save(this.refreshTokens.create(data));
  }

  async getValidRefreshTokenByHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.refreshTokens.findOne({
      where: {
        tokenHash,
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
    });
  }

  async revokeRefreshToken(refreshTokenId: number): Promise<void> {
    await this.refreshTokens.update({ refreshTokenId }, { revokedAt: new Date() });
  }
}

export const refreshTokenRepository = new RefreshTokenRepository();
