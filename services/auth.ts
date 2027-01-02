import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DATA_DIR, SITE_URL } from "@/constants/env";
import { ROUTES } from "@/constants/routes";
import { getDatabase } from "@/lib/database";
import { checkPassword } from "@/utils/password";

const SESSION_COOKIE = { name: "admin-session", path: ROUTES.ADMIN };
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_WRONG_TRIES = 10;
const WRONG_TRY_MS = 15 * 60 * 1000;

const adminsSchema = z.array(z.object({ email: z.string(), hash: z.string() }));

const readAdmins = async () =>
  adminsSchema.parse(
    JSON.parse(await readFile(join(DATA_DIR, "admins.json"), "utf8")),
  );

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const getVisitorAddress = async () =>
  (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";

const startSession = async (passwordHash: string) => {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + SESSION_MS;
  (await getDatabase())
    .prepare("insert into sessions values (?, ?, ?)")
    .run(hashToken(token), passwordHash, expires);
  (await cookies()).set({
    ...SESSION_COOKIE,
    value: token,
    expires,
    httpOnly: true,
    sameSite: "lax",
    secure: SITE_URL.startsWith("https"),
  });
};

export const signInAdmin = async (email: string, password: string) => {
  const db = await getDatabase();
  const address = await getVisitorAddress();
  const now = Date.now();
  db.prepare("delete from sessions where expires_at < ?").run(now);
  db.prepare("delete from wrong_tries where expires_at < ?").run(now);

  const tries = db
    .prepare("select count(*) as count from wrong_tries where address = ?")
    .get(address);
  if (Number(tries?.count) >= MAX_WRONG_TRIES) {
    return "Too many wrong tries. Wait 15 minutes and try again.";
  }

  const admin = (await readAdmins()).find(
    (one) => one.email === email.trim().toLowerCase(),
  );
  if (!admin || !checkPassword(password, admin.hash)) {
    db.prepare("insert into wrong_tries values (?, ?)").run(
      address,
      now + WRONG_TRY_MS,
    );
    return "The email or password is wrong.";
  }
  db.prepare("delete from wrong_tries where address = ?").run(address);
  await startSession(admin.hash);
  return null;
};

const readSessionToken = async () =>
  (await cookies()).get(SESSION_COOKIE.name)?.value ?? "";

export const signOutAdmin = async () => {
  (await getDatabase())
    .prepare("delete from sessions where token_hash = ?")
    .run(hashToken(await readSessionToken()));
  (await cookies()).delete(SESSION_COOKIE);
};

export const checkIsAdmin = cache(async () => {
  const session = (await getDatabase())
    .prepare(
      "select password_hash from sessions where token_hash = ? and expires_at > ?",
    )
    .get(hashToken(await readSessionToken()), Date.now());
  return (
    session !== undefined &&
    (await readAdmins()).some(({ hash }) => hash === session.password_hash)
  );
});

export const requireAdmin = async () => {
  if (!(await checkIsAdmin())) redirect(ROUTES.ADMIN_LOGIN);
};
