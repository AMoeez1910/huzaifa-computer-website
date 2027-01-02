import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { SettingKey } from "@/schemas/settings";
import type { CatalogKind } from "@/types/catalog";

const getNow = () => new Date().toISOString();
const textList = () =>
  text({ mode: "json" }).$type<string[]>().notNull().default([]);
const flag = () => integer({ mode: "boolean" }).notNull().default(false);

export const products = sqliteTable("products", {
  id: text()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  kind: text().$type<CatalogKind>().notNull(),
  name: text().notNull(),
  brand: text(),
  category: text().notNull(),
  price: integer(),
  discount: integer().notNull().default(0),
  description: text().notNull().default(""),
  photos: textList(),
  isActive: flag(),
  soldOut: flag(),
  type: text(),
  function: text(),
  usage: textList(),
  isNew: flag(),
  isFeatured: flag(),
  createdAt: text().notNull().$defaultFn(getNow),
  updatedAt: text().notNull().$defaultFn(getNow).$onUpdateFn(getNow),
});

export const settings = sqliteTable("settings", {
  key: text().$type<SettingKey>().primaryKey(),
  value: text({ mode: "json" }).notNull(),
});

export const sessions = sqliteTable("sessions", {
  tokenHash: text().primaryKey(),
  passwordHash: text().notNull(),
  expiresAt: integer().notNull(),
});

export const signInTries = sqliteTable("sign_in_tries", {
  address: text().notNull(),
  expiresAt: integer().notNull(),
});
