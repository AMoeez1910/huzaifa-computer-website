import "server-only";
import { randomUUID } from "node:crypto";
import { getDatabase } from "@/lib/database";
import type { ProductPatch, ProductValues } from "@/schemas/product";
import type { CatalogKind, CatalogRow } from "@/types/catalog";

const COLUMNS = "id, created_at, updated_at, data";

const toRow = ({ data, ...columns }: Record<string, unknown>) =>
  ({ ...columns, ...JSON.parse(String(data)) }) as CatalogRow;

export const readProducts = async (kind: CatalogKind) =>
  (await getDatabase())
    .prepare(
      `select ${COLUMNS} from products where kind = ? order by created_at desc`,
    )
    .all(kind)
    .map(toRow);

export const readProduct = async (kind: CatalogKind, id: string) => {
  const row = (await getDatabase())
    .prepare(`select ${COLUMNS} from products where kind = ? and id = ?`)
    .get(kind, id);
  return row ? toRow(row) : null;
};

export const addProduct = async (kind: CatalogKind, values: ProductValues) => {
  const now = new Date().toISOString();
  const { changes } = (await getDatabase())
    .prepare(`insert into products (kind, ${COLUMNS}) values (?, ?, ?, ?, ?)`)
    .run(kind, randomUUID(), now, now, JSON.stringify(values));
  return changes > 0;
};

export const changeProduct = async (
  kind: CatalogKind,
  id: string,
  values: ProductValues | ProductPatch,
) => {
  const fields = Object.entries(values);
  const { changes } = (await getDatabase())
    .prepare(
      `update products
       set updated_at = ?, data = json_set(data${", ?, json(?)".repeat(fields.length)})
       where kind = ? and id = ?`,
    )
    .run(
      new Date().toISOString(),
      ...fields.flatMap(([key, value]) => [`$.${key}`, JSON.stringify(value)]),
      kind,
      id,
    );
  return changes > 0;
};

export const removeProduct = async (kind: CatalogKind, id: string) => {
  const { changes } = (await getDatabase())
    .prepare("delete from products where kind = ? and id = ?")
    .run(kind, id);
  return changes > 0;
};
