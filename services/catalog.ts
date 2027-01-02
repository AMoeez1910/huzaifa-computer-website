import "server-only";
import { cache } from "react";
import { CARTRIDGE_CATEGORIES } from "@/constants/catalog";
import type { Campaign } from "@/schemas/settings";
import { readProducts } from "@/services/products";
import { getLiveCampaign } from "@/services/settings";
import type {
  CatalogItem,
  CatalogItemDetail,
  CatalogKind,
  CatalogRow,
} from "@/types/catalog";
import { checkIsCartridgeForPrinter } from "@/utils/cartridges";
import { getRowPhotos } from "@/utils/catalog";
import { getPrice } from "@/utils/pricing";
import { richTextToPlain } from "@/utils/rich-text";
import { makeProductRoute } from "@/utils/routes";

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getShortId = (id: string) => id.split("-")[0];

const toCatalogItem = (
  row: CatalogRow,
  kind: CatalogKind,
  campaign: Campaign | null,
): CatalogItemDetail => {
  const name = row.name.trim().replace(/\s+/g, " ");
  const condition = row.is_new ? "New" : "Used";
  const slug = `${slugify(name)}-${getShortId(row.id)}`;

  return {
    kind,
    id: row.id,
    slug,
    href: makeProductRoute(kind, slug),
    name,
    brand: row.brand ?? null,
    category: row.category,
    type: row.type ?? null,
    function: row.function ?? null,
    usage: row.usage ?? [],
    condition: kind === "printers" ? condition : null,
    isFeatured: Boolean(row.is_featured),
    soldOut: Boolean(row.sold_out),
    price: getPrice(row, kind, campaign),
    images: getRowPhotos(row),
    worksWith: [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    description: row.description,
  };
};

const addMatchingPrinters = async (accessories: CatalogItemDetail[]) => {
  const printers = (await getDetailedItems("printers")).map((printer) => ({
    name: printer.name,
    href: printer.href,
    description: richTextToPlain(printer.description),
  }));
  return accessories.map((item) =>
    CARTRIDGE_CATEGORIES.includes(item.category)
      ? {
          ...item,
          worksWith: printers
            .filter((printer) => checkIsCartridgeForPrinter(item.name, printer))
            .map(({ name, href }) => ({ label: name, href })),
        }
      : item,
  );
};

const getDetailedItems = cache(
  async (kind: CatalogKind): Promise<CatalogItemDetail[]> => {
    const [campaign, rows] = await Promise.all([
      getLiveCampaign(),
      readProducts(kind),
    ]);
    const items = rows
      .filter((row) => row.is_active)
      .map((row) => toCatalogItem(row, kind, campaign))
      .sort((a, b) => Number(a.soldOut) - Number(b.soldOut));
    return kind === "accessories" ? addMatchingPrinters(items) : items;
  },
);

const withoutDescription = (item: CatalogItemDetail): CatalogItem => {
  const { description: _description, ...rest } = item;
  return rest;
};

export const getItems = async (kind: CatalogKind): Promise<CatalogItem[]> =>
  (await getDetailedItems(kind)).map(withoutDescription);

export const findItem = async (kind: CatalogKind, slug: string) => {
  const items = await getDetailedItems(kind);
  return (
    items.find((item) => item.id === slug) ??
    items.find((item) => getShortId(item.id) === slug.split("-").at(-1)) ??
    null
  );
};

export const getCartridgesFor = async (printer: CatalogItem) =>
  (await getItems("accessories")).filter(({ worksWith }) =>
    worksWith.some(({ href }) => href === printer.href),
  );

const MAX_RELATED = 4;

export const getRelatedItems = async (item: CatalogItem) => {
  const getDistance = (other: CatalogItem) =>
    (other.category === item.category ? 0 : 4) +
    (other.type === item.type ? 0 : 2) +
    (other.function === item.function ? 0 : 1);
  const getPriceGap = (other: CatalogItem) =>
    Math.abs((other.price?.amount ?? 0) - (item.price?.amount ?? 0));

  return (await getItems(item.kind))
    .filter((other) => other.id !== item.id && !other.soldOut)
    .sort(
      (a, b) =>
        getDistance(a) - getDistance(b) || getPriceGap(a) - getPriceGap(b),
    )
    .slice(0, MAX_RELATED);
};
