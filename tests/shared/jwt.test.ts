import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import jwt from 'jsonwebtoken';
import { hashRefreshToken, signRefreshToken, verifyRefreshToken } from '../../src/shared/jwt';
import { JwtTokenType } from '../../src/types/auth';

describe('signRefreshToken', () => {
  it('issues a different token for the same user in the same second', () => {
    const first = signRefreshToken(9);
    const second = signRefreshToken(9);

    assert.notEqual(first, second);
    assert.notEqual(hashRefreshToken(first), hashRefreshToken(second));
    assert.notEqual(verifyRefreshToken(first).jti, verifyRefreshToken(second).jti);
  });
});

describe('verifyRefreshToken', () => {
  it('rejects a refresh token that has no jti', () => {
    const token = jwt.sign(
      { sub: '9', typ: JwtTokenType.REFRESH },
      process.env.JWT_REFRESH_SECRET as string,
      { expiresIn: '7d' },
    );

    assert.throws(() => verifyRefreshToken(token), { message: 'Invalid refresh token' });
  });
});
