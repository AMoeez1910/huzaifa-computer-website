import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { text } from "node:stream/consumers";
import { hashPassword } from "../utils/password.ts";

const email = process.argv[2]?.toLowerCase();
const password = (await text(process.stdin)).replace(/\r?\n$/, "");
if (!email?.includes("@") || password.length < 10) {
  console.error("Give an email, and a password of 10 characters or more.");
  process.exit(1);
}

const file = join(process.env.DATA_DIR, "admins.json");
const admins = JSON.parse(await readFile(file, "utf8").catch(() => "[]"));
const others = admins.filter((admin) => admin.email !== email);
await writeFile(
  file,
  JSON.stringify([...others, { email, hash: hashPassword(password) }], null, 2),
  { mode: 0o600 },
);
console.log(`${email} can sign in.`);
