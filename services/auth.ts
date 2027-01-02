import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/constants/env";
import { ROUTES } from "@/constants/routes";
import { readAdmins } from "@/repositories/admins";
import {
  addSession,
  readSession,
  removeSession,
} from "@/repositories/sessions";
import {
  addSignInTry,
  countSignInTries,
  removeSignInTries,
} from "@/repositories/sign-in-tries";
import { checkPassword } from "@/utils/password";

const SESSION_COOKIE = { name: "admin-session", path: ROUTES.ADMIN };
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_SIGN_IN_TRIES = 10;
const SIGN_IN_TRY_MS = 15 * 60 * 1000;

const getVisitorAddress = async () =>
  (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";

const findAdmin = async (email: string, password: string) => {
  const wanted = email.trim().toLowerCase();
  const admin = (await readAdmins()).find((one) => one.email === wanted);
  return admin && checkPassword(password, admin.hash) ? admin : null;
};

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const getTokenHash = async () => {
  const cookie = (await cookies()).get(SESSION_COOKIE.name);
  return hashToken(cookie?.value ?? "");
};

const startSession = async (passwordHash: string) => {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + SESSION_MS;

  await addSession({ tokenHash: hashToken(token), passwordHash, expiresAt });
  (await cookies()).set({
    ...SESSION_COOKIE,
    value: token,
    expires: expiresAt,
    httpOnly: true,
    sameSite: "lax",
    secure: SITE_URL.startsWith("https"),
  });
};

export const signInAdmin = async (email: string, password: string) => {
  const address = await getVisitorAddress();
  await addSignInTry({ address, expiresAt: Date.now() + SIGN_IN_TRY_MS });
  if ((await countSignInTries(address)) > MAX_SIGN_IN_TRIES) {
    return "Too many wrong tries. Wait 15 minutes and try again.";
  }

  const admin = await findAdmin(email, password);
  if (!admin) return "The email or password is wrong.";

  await removeSignInTries(address);
  await startSession(admin.hash);
  return null;
};

export const signOutAdmin = async () => {
  await removeSession(await getTokenHash());
  (await cookies()).delete(SESSION_COOKIE);
};

export const checkIsAdmin = cache(async () => {
  const session = await readSession(await getTokenHash());
  if (!session) return false;

  const admins = await readAdmins();
  return admins.some((admin) => admin.hash === session.passwordHash);
});

export const requireAdmin = async () => {
  if (!(await checkIsAdmin())) redirect(ROUTES.ADMIN_LOGIN);
};
