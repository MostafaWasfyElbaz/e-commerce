import bcrypt from 'bcrypt';

export const createHash = async (text: string) => {
  return await bcrypt.hash(text, Number(process.env.BCRYPT_SALT_ROUNDS));
};

export const compareHash = async (text: string, hash: string) => {
  return await bcrypt.compare(text, hash);
};
