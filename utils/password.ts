import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 32;

export const hashPassword = (
  password: string,
  salt = randomBytes(16).toString("hex"),
) => `${salt}:${scryptSync(password, salt, KEY_LENGTH).toString("hex")}`;

export const checkPassword = (password: string, hash: string) => {
  const given = Buffer.from(hashPassword(password, hash.split(":")[0]));
  const saved = Buffer.from(hash);
  return given.length === saved.length && timingSafeEqual(given, saved);
};
