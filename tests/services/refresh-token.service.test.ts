import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { RefreshTokenService } from '../../src/services/refresh-token.service';
import { mockFn } from '../helpers/mock-fn';

const getValidRefreshTokenByHash = mockFn();
const revokeRefreshToken = mockFn();

mock.module('../../src/repositories/refresh-token.repository.ts', {
  namedExports: {
    refreshTokenRepository: {
      insertRefreshToken: mockFn(),
      getValidRefreshTokenByHash,
      revokeRefreshToken,
      revokeAllByUserId: mockFn(),
    },
  },
});

let service: RefreshTokenService;

before(async () => {
  const { RefreshTokenService } = await import('../../src/services/refresh-token.service.ts');
  service = new RefreshTokenService();
});

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

describe('RefreshTokenService.revokePresentedToken', () => {
  beforeEach(() => {
    getValidRefreshTokenByHash.mock.resetCalls();
    revokeRefreshToken.mock.resetCalls();
    revokeRefreshToken.mock.mockImplementation(async () => undefined);
  });

  it('revokes an active token that belongs to the user', async () => {
    getValidRefreshTokenByHash.mock.mockImplementation(async () => ({
      refreshTokenId: 3,
      userId: 9,
    }));

    await service.revokePresentedToken(9, 'raw-token');

    assert.deepEqual(getValidRefreshTokenByHash.mock.calls[0].arguments, [hash('raw-token')]);
    assert.deepEqual(revokeRefreshToken.mock.calls[0].arguments, [3]);
  });

  it('does nothing when the token is missing, expired, or already revoked', async () => {
    getValidRefreshTokenByHash.mock.mockImplementation(async () => null);

    await service.revokePresentedToken(9, 'raw-token');

    assert.equal(revokeRefreshToken.mock.calls.length, 0);
  });

  it('does nothing when the token belongs to another user', async () => {
    getValidRefreshTokenByHash.mock.mockImplementation(async () => ({
      refreshTokenId: 3,
      userId: 4,
    }));

    await service.revokePresentedToken(9, 'raw-token');

    assert.equal(revokeRefreshToken.mock.calls.length, 0);
  });
});
