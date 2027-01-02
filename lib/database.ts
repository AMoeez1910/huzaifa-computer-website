import "server-only";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { drizzle, type NodeSQLiteDatabase } from "drizzle-orm/node-sqlite";
import { migrate } from "drizzle-orm/node-sqlite/migrator";
import { connection } from "next/server";
import { DATA_DIR } from "@/constants/env";

let database: NodeSQLiteDatabase | undefined;

const openDatabase = () => {
  const client = new DatabaseSync(join(DATA_DIR, "shop.db"), { timeout: 5000 });
  const opened = drizzle({ client });
  migrate(opened, { migrationsFolder: join(process.cwd(), "migrations") });
  return opened;
};

export const getDatabase = async () => {
  await connection();
  database ??= openDatabase();
  return database;
};
