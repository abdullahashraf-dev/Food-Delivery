export const ok = <T>(data: T, message = 'Success') => ({
  success: true as const,
  message,
  data,
});

export const fail = (message: string, details?: unknown) => ({
  success: false as const,
  message,
  ...(details !== undefined ? { details } : {}),
});
