import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const makeKey = (password: string, salt: string) =>
  scryptSync(password, salt, 32);

export const hashPassword = (password: string) => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${makeKey(password, salt).toString("hex")}`;
};

export const checkPassword = (password: string, hash: string) => {
  const [salt, key] = hash.split(":");
  return timingSafeEqual(makeKey(password, salt), Buffer.from(key, "hex"));
};
