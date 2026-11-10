import { createHash, randomUUID } from 'crypto';
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { env } from '../config';
import {
  AccessTokenPayload,
  JwtTokenType,
  RefreshTokenPayload,
  SignAccessTokenInput,
} from '../types/auth';

const durationToMs = (value: string): number => {
  const match = /^(\d+)([smhd])$/.exec(value);

  if (!match) {
    throw new Error(`Invalid JWT duration: ${value}`);
  }

  const amount = Number(match[1]);
  const unit = match[2] as 's' | 'm' | 'h' | 'd';
  const unitMs = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

  return amount * unitMs[unit];
};

const asJwtPayload = (payload: string | JwtPayload): JwtPayload | null => {
  if (typeof payload === 'string') {
    return null;
  }

  return payload;
};

export const getAccessExpiresInSeconds = (): number =>
  durationToMs(env.jwt.accessExpiresIn) / 1000;

export const getRefreshTokenExpiresAt = (): Date =>
  new Date(Date.now() + durationToMs(env.jwt.refreshExpiresIn));

export const hashRefreshToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');

export const signAccessToken = (input: SignAccessTokenInput): string => {
  const payload: AccessTokenPayload = {
    sub: String(input.userId),
    role: input.role,
    typ: JwtTokenType.ACCESS,
  };

  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn as SignOptions['expiresIn'],
  });
};

export const signRefreshToken = (userId: number): string => {
  const payload: RefreshTokenPayload = {
    sub: String(userId),
    typ: JwtTokenType.REFRESH,
    jti: randomUUID(),
  };

  return jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn as SignOptions['expiresIn'],
  });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const payload = asJwtPayload(jwt.verify(token, env.jwt.accessSecret));

  if (
    !payload ||
    payload.typ !== JwtTokenType.ACCESS ||
    typeof payload.sub !== 'string' ||
    payload.sub.length === 0 ||
    typeof payload.role !== 'string' ||
    payload.role.length === 0
  ) {
    throw new Error('Invalid access token');
  }

  return { sub: payload.sub, role: payload.role, typ: JwtTokenType.ACCESS };
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  const payload = asJwtPayload(jwt.verify(token, env.jwt.refreshSecret));

  if (
    !payload ||
    payload.typ !== JwtTokenType.REFRESH ||
    typeof payload.sub !== 'string' ||
    payload.sub.length === 0 ||
    typeof payload.jti !== 'string' ||
    payload.jti.length === 0
  ) {
    throw new Error('Invalid refresh token');
  }

  return { sub: payload.sub, typ: JwtTokenType.REFRESH, jti: payload.jti };
};

export const parseBearerToken = (header: string | undefined): string | null => {
  if (!header) {
    return null;
  }

  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());

  return match?.[1] ?? null;
};

export const parseUserIdFromSub = (sub: string): number => {
  const userId = Number(sub);

  if (!Number.isInteger(userId) || userId < 1) {
    throw new Error('Invalid token subject');
  }

  return userId;
};
