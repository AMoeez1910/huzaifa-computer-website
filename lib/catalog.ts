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

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The part of the id that goes in the URL: enough of a UUID to be unique. */
function shortId(id: string) {
  return id.split("-")[0];
}

function toCatalogItem(
  row: CatalogRow,
  kind: CatalogKind,
  campaign: Campaign | null,
): CatalogItemDetail {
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
}

/** Fills in which printers each cartridge fits. */
async function addPrinters(accessories: CatalogItemDetail[]) {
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
}

/**
 * Every visible product of a kind, newest first with sold-out items last.
 * Throws on failure so a cached page is kept rather than replaced by an
 * empty catalogue.
 */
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

function withoutDescription(item: CatalogItemDetail): CatalogItem {
  const { description: _description, ...rest } = item;
  return rest;
}

export async function getItems(kind: CatalogKind): Promise<CatalogItem[]> {
  return (await getDetailedItems(kind)).map(withoutDescription);
}

/** The last part of a product's address, such as "hp-laserjet-5200-e0961da6". */
export function itemSlug(item: CatalogItem) {
  return item.href.split("/").at(-1)!;
}

/**
 * Finds a product by its URL segment. Also accepts the bare id used by older
 * links; compare `href` to know when to redirect.
 */
export async function findItem(kind: CatalogKind, segment: string) {
  const items = await getDetailedItems(kind);
  return (
    items.find((item) => item.id === segment) ??
    items.find((item) => shortId(item.id) === segment.split("-").at(-1)) ??
    null
  );
}

export async function getCartridgesFor(printer: CatalogItem) {
  return (await getItems("accessories")).filter(({ worksWith }) =>
    worksWith.some(({ href }) => href === printer.href),
  );
}

const MAX_RELATED = 4;

/** Similar products: same category first, then same function, closest price. */
export async function getRelatedItems(item: CatalogItem) {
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
}
