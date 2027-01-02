import "server-only";
import { eq, lt } from "drizzle-orm";
import { getDatabase } from "@/lib/database";
import { signInTries } from "@/schemas/tables";

export const addSignInTry = async (
  signInTry: typeof signInTries.$inferInsert,
) => {
  const db = await getDatabase();
  db.delete(signInTries).where(lt(signInTries.expiresAt, Date.now())).run();
  db.insert(signInTries).values(signInTry).run();
};

export const countSignInTries = async (address: string) => {
  const db = await getDatabase();
  return db.$count(signInTries, eq(signInTries.address, address));
};

export const removeSignInTries = async (address: string) => {
  const db = await getDatabase();
  db.delete(signInTries).where(eq(signInTries.address, address)).run();
};
