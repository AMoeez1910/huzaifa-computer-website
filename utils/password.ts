import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const KEY_LENGTH = 32;

const checkIsSame = (a: Buffer, b: Buffer) =>
  a.length === b.length && timingSafeEqual(a, b);

export const hashPassword = (
  password: string,
  salt = randomBytes(16).toString("hex"),
) => `${salt}:${scryptSync(password, salt, KEY_LENGTH).toString("hex")}`;

export const checkPassword = (password: string, hash: string) =>
  checkIsSame(
    Buffer.from(hashPassword(password, hash.split(":")[0])),
    Buffer.from(hash),
  );

const sign = (email: string, expiresAt: number, hash: string) =>
  createHmac("sha256", hash)
    .update(`${email}:${expiresAt}`)
    .digest("base64url");

export const makeSession = (email: string, expiresAt: number, hash: string) =>
  `${expiresAt}.${sign(email, expiresAt, hash)}`;

export const checkSession = (session: string, email: string, hash: string) => {
  const expiresAt = Number(session.split(".")[0]);
  return (
    expiresAt > Date.now() &&
    checkIsSame(
      Buffer.from(session),
      Buffer.from(makeSession(email, expiresAt, hash)),
    )
  );
};
