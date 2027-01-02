import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { getDatabase } from "@/lib/database";
import type { ProductPatch, ProductValues } from "@/schemas/product";
import { products } from "@/schemas/tables";
import type { CatalogKind } from "@/types/catalog";

const matchProduct = (kind: CatalogKind, id: string) =>
  and(eq(products.kind, kind), eq(products.id, id));

export const readProducts = async (kind: CatalogKind) => {
  const db = await getDatabase();
  return db
    .select()
    .from(products)
    .where(eq(products.kind, kind))
    .orderBy(desc(products.createdAt))
    .all();
};

export const readProduct = async (kind: CatalogKind, id: string) => {
  const db = await getDatabase();
  return db.select().from(products).where(matchProduct(kind, id)).get() ?? null;
};

export const addProduct = async (kind: CatalogKind, values: ProductValues) => {
  const db = await getDatabase();
  const { changes } = db
    .insert(products)
    .values({ ...values, kind })
    .run();
  return changes > 0;
};

export const changeProduct = async (
  kind: CatalogKind,
  id: string,
  values: ProductValues | ProductPatch,
) => {
  const db = await getDatabase();
  const { changes } = db
    .update(products)
    .set(values)
    .where(matchProduct(kind, id))
    .run();
  return changes > 0;
};

export const removeProduct = async (kind: CatalogKind, id: string) => {
  const db = await getDatabase();
  const { changes } = db.delete(products).where(matchProduct(kind, id)).run();
  return changes > 0;
};
