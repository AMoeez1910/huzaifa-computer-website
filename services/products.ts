import "server-only";
import { randomUUID } from "node:crypto";
import { changeRows, readRow, readRows } from "@/lib/database";
import type { ProductPatch, ProductValues } from "@/schemas/product";
import type { CatalogKind, CatalogRow } from "@/types/catalog";

const toCatalogRow = (row: Record<string, unknown>) => {
  const { id, created_at, updated_at, data } = row;
  const details = JSON.parse(String(data));
  return { id, created_at, updated_at, ...details } as CatalogRow;
};

const getNow = () => new Date().toISOString();

export const readProducts = async (kind: CatalogKind) => {
  const rows = await readRows(
    "select * from products where kind = :kind order by created_at desc",
    { kind },
  );
  return rows.map(toCatalogRow);
};

export const readProduct = async (kind: CatalogKind, id: string) => {
  const row = await readRow(
    "select * from products where kind = :kind and id = :id",
    { kind, id },
  );
  return row ? toCatalogRow(row) : null;
};

export const addProduct = async (kind: CatalogKind, values: ProductValues) =>
  changeRows(
    `insert into products (kind, id, created_at, updated_at, data)
     values (:kind, :id, :now, :now, :data)`,
    { kind, id: randomUUID(), now: getNow(), data: JSON.stringify(values) },
  );

export const changeProduct = async (
  kind: CatalogKind,
  id: string,
  values: ProductValues | ProductPatch,
) =>
  changeRows(
    `update products
     set updated_at = :now, data = json_patch(data, :values)
     where kind = :kind and id = :id`,
    { kind, id, now: getNow(), values: JSON.stringify(values) },
  );

export const removeProduct = async (kind: CatalogKind, id: string) =>
  changeRows("delete from products where kind = :kind and id = :id", {
    kind,
    id,
  });
