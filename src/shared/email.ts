export const normalizeEmail = (email: string | null | undefined): string | null => {
  const trimmed = email?.trim();

  if (!trimmed) {
    return null;
  }

  return trimmed.toLowerCase();
};
