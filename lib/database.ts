import "server-only";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { connection } from "next/server";
import { TABLES } from "@/constants/database";
import { DATA_DIR } from "@/constants/env";

let database: DatabaseSync | undefined;

const open = () => {
  const opened = new DatabaseSync(join(DATA_DIR, "shop.db"), { timeout: 5000 });
  opened.exec(TABLES);
  return opened;
};

export const getDatabase = async () => {
  await connection();
  database ??= open();
  return database;
};
