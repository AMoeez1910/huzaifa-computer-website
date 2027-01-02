import "server-only";
import { join } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { connection } from "next/server";
import { TABLES } from "@/constants/database";
import { DATA_DIR } from "@/constants/env";

type Values = Record<string, SQLInputValue>;

let database: DatabaseSync | undefined;

const openDatabase = () => {
  const opened = new DatabaseSync(join(DATA_DIR, "shop.db"), { timeout: 5000 });
  opened.exec(TABLES);
  return opened;
};

const prepare = async (sql: string) => {
  await connection();
  database ??= openDatabase();
  return database.prepare(sql);
};

export const readRows = async (sql: string, values: Values) =>
  (await prepare(sql)).all(values);

export const readRow = async (sql: string, values: Values) =>
  (await prepare(sql)).get(values);

export const changeRows = async (sql: string, values: Values) => {
  const { changes } = (await prepare(sql)).run(values);
  return changes > 0;
};
