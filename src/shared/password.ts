import bcrypt from 'bcrypt';

const BCRYPT_ROUNDS = 10;

export const hashPassword = async (plain: string): Promise<string> => {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
};

export const comparePassword = async (plain: string, hashed: string): Promise<boolean> => {
  return bcrypt.compare(plain, hashed);
};

export const isHashedPassword = (value: string | null): boolean => {
  return typeof value === 'string' && value.startsWith('$2');
};
