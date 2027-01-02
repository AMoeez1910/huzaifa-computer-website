import assert from "node:assert/strict";
import { test } from "node:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrate } from "drizzle-orm/node-sqlite/migrator";
import { products } from "./tables.ts";

const openEmptyDatabase = () => {
  const db = drizzle(":memory:");
  migrate(db, { migrationsFolder: "migrations" });
  return db;
};

test("the migrations make the tables that the code uses", () => {
  const db = openEmptyDatabase();
  const paper = { kind: "accessories", name: "A4 Paper", category: "Paper" };
  const saved = db
    .insert(products)
    .values({ ...paper, photos: ["/photos/one.jpg"] })
    .returning()
    .get();

  assert.deepEqual(saved, {
    ...paper,
    id: saved.id,
    brand: null,
    price: null,
    discount: 0,
    description: "",
    photos: ["/photos/one.jpg"],
    isActive: false,
    soldOut: false,
    type: null,
    function: null,
    usage: [],
    isNew: false,
    isFeatured: false,
    createdAt: saved.createdAt,
    updatedAt: saved.updatedAt,
  });
});

test("a quick edit changes only what it names", () => {
  const db = openEmptyDatabase();
  const toner = { kind: "accessories", name: "85A", category: "Toner" };
  const before = db
    .insert(products)
    .values({ ...toner, price: 3000 })
    .returning()
    .get();
  db.update(products)
    .set({ price: null })
    .where(eq(products.id, before.id))
    .run();

  const after = db.select().from(products).get();
  assert.deepEqual(after, {
    ...before,
    price: null,
    updatedAt: after.updatedAt,
  });
});
