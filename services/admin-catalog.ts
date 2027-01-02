import "server-only";
import { requireAdmin } from "@/services/auth";
import { readProduct, readProducts } from "@/services/products";
import { getSettings } from "@/services/settings";
import type { CatalogKind } from "@/types/catalog";
import { richTextToPlain } from "@/utils/rich-text";

export const getAdminRows = async (kind: CatalogKind) => {
  await requireAdmin();
  return readProducts(kind);
};

export const getAdminRow = async (kind: CatalogKind, id: string) => {
  await requireAdmin();
  return readProduct(kind, id);
};

export const getPrintersToMatch = async () =>
  (await getAdminRows("printers"))
    .filter((row) => row.is_active)
    .map((row) => ({
      name: row.name,
      description: richTextToPlain(row.description),
    }));

export const getAdminSettings = async () => {
  await requireAdmin();
  return getSettings();
};
