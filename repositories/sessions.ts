import "server-only";
import { and, eq, gt, lt } from "drizzle-orm";
import { getDatabase } from "@/lib/database";
import { sessions } from "@/schemas/tables";

export const readSession = async (tokenHash: string) => {
  const db = await getDatabase();
  return db
    .select()
    .from(sessions)
    .where(
      and(
        eq(sessions.tokenHash, tokenHash),
        gt(sessions.expiresAt, Date.now()),
      ),
    )
    .get();
};

export const addSession = async (session: typeof sessions.$inferInsert) => {
  const db = await getDatabase();
  db.delete(sessions).where(lt(sessions.expiresAt, Date.now())).run();
  db.insert(sessions).values(session).run();
};

export const removeSession = async (tokenHash: string) => {
  const db = await getDatabase();
  db.delete(sessions).where(eq(sessions.tokenHash, tokenHash)).run();
};
