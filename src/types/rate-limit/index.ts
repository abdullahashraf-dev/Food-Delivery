export type RateLimitOverrides = {
  windowMs?: number;
  max?: number;
  enabled?: boolean;
};

export type RateLimitSettings = {
  windowMs: number;
  max: number;
  enabled: boolean;
};
