import "server-only";
import { headers } from "next/headers";
import { changeRows } from "@/lib/database";

const MAX_TRIES = 10;
const REMEMBER_MS = 15 * 60 * 1000;

const getVisitorAddress = async () =>
  (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";

export const addSignInTry = async () => {
  const now = Date.now();
  return changeRows(
    `insert into sign_in_tries (address, expires_at)
     select :address, :expiresAt
     where (
       select count(*) from sign_in_tries
       where address = :address and expires_at > :now
     ) < :maxTries`,
    {
      address: await getVisitorAddress(),
      expiresAt: now + REMEMBER_MS,
      now,
      maxTries: MAX_TRIES,
    },
  );
};

export const clearSignInTries = async () =>
  changeRows(
    "delete from sign_in_tries where address = :address or expires_at < :now",
    { address: await getVisitorAddress(), now: Date.now() },
  );
