import "server-only";
import { cache } from "react";
import { CARTRIDGE_CATEGORIES, cartridgeFits } from "@/lib/cartridges";
import { getPrice } from "@/lib/pricing";
import { richTextToPlain } from "@/lib/rich-text";
import { getLiveCampaign } from "@/lib/settings";
import type { Campaign } from "@/lib/settings-schema";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  CatalogItem,
  CatalogItemDetail,
  CatalogKind,
  CatalogRow,
} from "@/types/catalog";

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const shortId = (id: string) => id.split("-")[0];

const toCatalogItem = (
  row: CatalogRow,
  kind: CatalogKind,
  campaign: Campaign | null,
): CatalogItemDetail => {
  const id = String(row.id);
  const name = row.name.trim().replace(/\s+/g, " ");
  const images = [row.main_image, ...(row.images ?? [])].filter(
    (src): src is string => Boolean(src),
  );

  return {
    kind,
    id,
    href: `/${kind}/${slugify(name)}-${shortId(id)}`,
    name,
    brand: row.brand,
    category: row.category,
    type: row.type ?? null,
    function: row.function ?? null,
    usage: row.usage ?? [],
    condition: kind === "printers" ? (row.is_new ? "New" : "Used") : null,
    isFeatured: Boolean(row.is_featured),
    soldOut: Boolean(row.sold_out),
    price: getPrice(row, kind, campaign),
    images: [...new Set(images)],
    worksWith: [],
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? row.created_at,
    description: row.description,
  };
};

const addPrinters = async (accessories: CatalogItemDetail[]) => {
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
            .filter((printer) => cartridgeFits(item.name, printer))
            .map(({ name, href }) => ({ name, href })),
        }
      : item,
  );
};

const getDetailedItems = cache(
  async (kind: CatalogKind): Promise<CatalogItemDetail[]> => {
    const [campaign, { data, error }] = await Promise.all([
      getLiveCampaign(),
      createPublicClient("catalog")
        .from(kind)
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false }),
    ]);
    if (error) throw new Error(`Could not load ${kind}: ${error.message}`);

    const items = (data as CatalogRow[])
      .map((row) => toCatalogItem(row, kind, campaign))
      .sort((a, b) => Number(a.soldOut) - Number(b.soldOut));
    return kind === "accessories" ? addPrinters(items) : items;
  },
);

const withoutDescription = (item: CatalogItemDetail): CatalogItem => {
  const { description: _description, ...rest } = item;
  return rest;
};

export const getItems = async (kind: CatalogKind): Promise<CatalogItem[]> =>
  (await getDetailedItems(kind)).map(withoutDescription);

export const itemSlug = (item: CatalogItem) => item.href.split("/").at(-1)!;

export const findItem = async (kind: CatalogKind, segment: string) => {
  const items = await getDetailedItems(kind);
  return (
    items.find((item) => item.id === segment) ??
    items.find((item) => shortId(item.id) === segment.split("-").at(-1)) ??
    null
  );
};

export const getCartridgesFor = async (printer: CatalogItem) =>
  (await getItems("accessories")).filter(({ worksWith }) =>
    worksWith.some(({ href }) => href === printer.href),
  );

const MAX_RELATED = 4;

export const getRelatedItems = async (item: CatalogItem) => {
  const score = (other: CatalogItem) =>
    (other.category === item.category ? 0 : 4) +
    (other.type === item.type ? 0 : 2) +
    (other.function === item.function ? 0 : 1);
  const priceGap = (other: CatalogItem) =>
    Math.abs((other.price?.amount ?? 0) - (item.price?.amount ?? 0));

  return (await getItems(item.kind))
    .filter((other) => other.id !== item.id && !other.soldOut)
    .sort((a, b) => score(a) - score(b) || priceGap(a) - priceGap(b))
    .slice(0, MAX_RELATED);
};
