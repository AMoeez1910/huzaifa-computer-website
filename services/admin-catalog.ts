import "server-only";
import { readProduct, readProducts } from "@/repositories/products";
import { requireAdmin } from "@/services/auth";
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
    .filter((row) => row.isActive)
    .map((row) => ({
      name: row.name,
      description: richTextToPlain(row.description),
    }));

export const getAdminSettings = async () => {
  await requireAdmin();
  return getSettings();
};
