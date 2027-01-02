import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DATA_DIR, SITE_URL } from "@/constants/env";
import { ROUTES } from "@/constants/routes";
import { changeRows, readRow } from "@/lib/database";
import { addSignInTry, clearSignInTries } from "@/services/sign-in-tries";
import { checkPassword } from "@/utils/password";

const SESSION_COOKIE = { name: "admin-session", path: ROUTES.ADMIN };
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

const adminsSchema = z.array(z.object({ email: z.string(), hash: z.string() }));

const readAdmins = async () => {
  const file = await readFile(join(DATA_DIR, "admins.json"), "utf8");
  return adminsSchema.parse(JSON.parse(file));
};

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
  const now = Date.now();
  const expiresAt = now + SESSION_MS;

  await changeRows("delete from sessions where expires_at < :now", { now });
  await changeRows(
    `insert into sessions (token_hash, password_hash, expires_at)
     values (:tokenHash, :passwordHash, :expiresAt)`,
    { tokenHash: hashToken(token), passwordHash, expiresAt },
  );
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
  const isAllowed = await addSignInTry();
  if (!isAllowed) return "Too many wrong tries. Wait 15 minutes and try again.";

  const admin = await findAdmin(email, password);
  if (!admin) return "The email or password is wrong.";

  await clearSignInTries();
  await startSession(admin.hash);
  return null;
};

export const signOutAdmin = async () => {
  await changeRows("delete from sessions where token_hash = :tokenHash", {
    tokenHash: await getTokenHash(),
  });
  (await cookies()).delete(SESSION_COOKIE);
};

export const checkIsAdmin = cache(async () => {
  const session = await readRow(
    `select password_hash from sessions
     where token_hash = :tokenHash and expires_at > :now`,
    { tokenHash: await getTokenHash(), now: Date.now() },
  );
  if (!session) return false;

  const admins = await readAdmins();
  return admins.some((admin) => admin.hash === session.password_hash);
});

export const requireAdmin = async () => {
  if (!(await checkIsAdmin())) redirect(ROUTES.ADMIN_LOGIN);
};
