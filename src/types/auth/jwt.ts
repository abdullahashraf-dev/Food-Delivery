export const JwtTokenType = {
  ACCESS: 'access',
  REFRESH: 'refresh',
} as const;

export type JwtTokenType = (typeof JwtTokenType)[keyof typeof JwtTokenType];

export type AccessTokenPayload = {
  sub: string;
  role: string;
  typ: typeof JwtTokenType.ACCESS;
};

export type RefreshTokenPayload = {
  sub: string;
  typ: typeof JwtTokenType.REFRESH;
  jti: string;
};

export type SignAccessTokenInput = {
  userId: number;
  role: string;
};
