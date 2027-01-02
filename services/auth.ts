import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DATA_DIR, SITE_URL } from "@/constants/env";
import { ROUTES } from "@/constants/routes";
import { checkPassword, checkSession, makeSession } from "@/utils/password";

const SESSION_COOKIE = "admin-session";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_WRONG_TRIES = 10;
const TRIES_RESET_MS = 15 * 60 * 1000;

const adminsSchema = z.array(z.object({ email: z.email(), hash: z.string() }));

const wrongTries = new Map<string, { count: number; until: number }>();

const readAdmins = async () =>
  adminsSchema.parse(
    JSON.parse(await readFile(join(DATA_DIR, "admins.json"), "utf8")),
  );

const getVisitorAddress = async () =>
  (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";

const countWrongTry = (address: string) => {
  const now = Date.now();
  for (const [key, { until }] of wrongTries) {
    if (until < now) wrongTries.delete(key);
  }
  const count = (wrongTries.get(address)?.count ?? 0) + 1;
  wrongTries.set(address, { count, until: now + TRIES_RESET_MS });
};

const checkIsBlocked = (address: string) => {
  const tries = wrongTries.get(address);
  return Boolean(
    tries && tries.count >= MAX_WRONG_TRIES && tries.until > Date.now(),
  );
};

export const signInAdmin = async (email: string, password: string) => {
  const address = await getVisitorAddress();
  if (checkIsBlocked(address)) {
    return "Too many wrong tries. Wait 15 minutes and try again.";
  }
  const admin = (await readAdmins()).find(
    (one) => one.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!admin || !checkPassword(password, admin.hash)) {
    countWrongTry(address);
    return "The email or password is wrong.";
  }
  const expires = Date.now() + SESSION_MS;
  (await cookies()).set(
    SESSION_COOKIE,
    makeSession(admin.email, expires, admin.hash),
    {
      expires,
      httpOnly: true,
      path: ROUTES.ADMIN,
      sameSite: "lax",
      secure: SITE_URL.startsWith("https"),
    },
  );
  return null;
};

export const signOutAdmin = async () =>
  (await cookies()).delete({ name: SESSION_COOKIE, path: ROUTES.ADMIN });

export const checkIsAdmin = cache(async () => {
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  return (
    session !== undefined &&
    (await readAdmins()).some(({ email, hash }) =>
      checkSession(session, email, hash),
    )
  );
});

export const requireAdmin = async () => {
  if (!(await checkIsAdmin())) redirect(ROUTES.ADMIN_LOGIN);
};
