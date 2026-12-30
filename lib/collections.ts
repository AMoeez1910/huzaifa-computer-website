import { BRANDS } from "@/lib/catalog-options";
import type { CatalogItem, CatalogKind } from "@/types/catalog";

export type CollectionGroup =
  "Brand" | "Technology" | "Use" | "Price" | "Condition" | "Accessories";

export interface Collection {
  slug: string;
  kind: CatalogKind;
  group: CollectionGroup;
  /** Short name for menus and links. */
  label: string;
  /** Page heading. */
  title: string;
  /** Title in search results, worded the way people search for prices. */
  searchTitle: string;
  intro: string;
  matches: (item: CatalogItem) => boolean;
}

const titles = (noun: string, plural = `${noun}s`) => ({
  title: plural,
  searchTitle: `${noun} price in Pakistan`,
});

const brandCollection = (brand: string): Collection => ({
  slug: `${brand.toLowerCase()}-printers`,
  kind: "printers",
  group: "Brand",
  label: brand,
  ...titles(`${brand} printer`),
  intro: `${brand} printers in stock, with prices in PKR. Call or message us to check a model before you visit.`,
  matches: (item) => item.brand === brand,
});

const accessoryCollection = (
  category: string,
  intro: string,
  pageTitles: ReturnType<typeof titles>,
): Collection => ({
  slug: category.toLowerCase().replace(/ /g, "-"),
  kind: "accessories",
  group: "Accessories",
  label: category,
  ...pageTitles,
  intro,
  matches: (item) => item.category === category,
});

/** Landing pages for the ways people search, each with its own URL. */
export const COLLECTIONS: Collection[] = [
  {
    slug: "laserjet-printers",
    kind: "printers",
    group: "Technology",
    label: "LaserJet",
    ...titles("Laser printer"),
    intro:
      "HP LaserJet and other laser printers for fast, sharp text and heavy monthly use. Call or message to order.",
    matches: (item) => item.category === "LaserJet",
  },
  {
    slug: "inkjet-printers",
    kind: "printers",
    group: "Technology",
    label: "Inkjet",
    ...titles("Inkjet printer"),
    intro:
      "Inkjet and ink tank printers for color documents and photos at home or in a small office.",
    matches: (item) => item.category === "Inkjet",
  },
  {
    slug: "scanners",
    kind: "printers",
    group: "Technology",
    label: "Scanners",
    ...titles("Scanner"),
    intro: "Document and flatbed scanners for home and office use.",
    matches: (item) => item.category === "Scanner",
  },
  {
    slug: "color-printers",
    kind: "printers",
    group: "Technology",
    label: "Color",
    ...titles("Color printer"),
    intro:
      "Color laser and inkjet printers for presentations, marketing material and photos.",
    matches: (item) => item.type === "Color",
  },
  {
    slug: "black-and-white-printers",
    kind: "printers",
    group: "Technology",
    label: "Black and white",
    ...titles("Black and white printer"),
    intro:
      "Mono printers with a low cost per page, suited to invoices, reports and everyday documents.",
    matches: (item) => item.type === "Black and White",
  },
  {
    slug: "all-in-one-printers",
    kind: "printers",
    group: "Technology",
    label: "All-in-one",
    title: "All-in-one printers",
    searchTitle: "All-in-one (3 in 1) printer price in Pakistan",
    intro:
      "Print, scan and copy from one machine. New and used models with prices in PKR.",
    matches: (item) => item.function === "All-in-One",
  },
  {
    slug: "wireless-printers",
    kind: "printers",
    group: "Technology",
    label: "Wi-Fi",
    ...titles("Wi-Fi printer"),
    intro:
      "Wireless printers that print from a phone or laptop without a cable.",
    // Makers end the model number with a "w" when it has Wi-Fi, as in M130nw.
    matches: (item) => /\d[a-z]*w\b/i.test(item.name),
  },
  {
    slug: "duplex-printers",
    kind: "printers",
    group: "Technology",
    label: "Two-sided",
    ...titles("Duplex printer"),
    intro:
      "Printers that print on both sides of the page by themselves, which saves paper on long documents.",
    // A "d" after the model number means automatic two-sided, as in M404dn.
    matches: (item) => /\d[a-z]*d[a-z]*\b/i.test(item.name),
  },
  {
    slug: "home-printers",
    kind: "printers",
    group: "Use",
    label: "Home",
    ...titles("Home printer"),
    intro: "Compact printers for homework, forms and everyday printing.",
    matches: (item) => item.usage.includes("Home"),
  },
  {
    slug: "office-printers",
    kind: "printers",
    group: "Use",
    label: "Business",
    ...titles("Office printer"),
    intro: "Printers for small and medium offices that print every day.",
    matches: (item) => item.usage.includes("Business"),
  },
  {
    slug: "enterprise-printers",
    kind: "printers",
    group: "Use",
    label: "Enterprise",
    ...titles("Enterprise printer"),
    intro: "High-volume printers for busy departments and shared networks.",
    matches: (item) => item.usage.includes("Enterprise"),
  },
  {
    slug: "printers-under-25000",
    kind: "printers",
    group: "Price",
    label: "Under PKR 25,000",
    title: "Printers under PKR 25,000",
    searchTitle: "Printers under 25,000 in Pakistan",
    intro: "Our lowest priced printers, for homes, students and small shops.",
    matches: (item) => item.price !== null && item.price.amount < 25_000,
  },
  {
    slug: "printers-25000-to-50000",
    kind: "printers",
    group: "Price",
    label: "PKR 25,000 to 50,000",
    title: "Printers from PKR 25,000 to 50,000",
    searchTitle: "Printers from 25,000 to 50,000 in Pakistan",
    intro:
      "Faster printers, all-in-one models and color laser printers in the middle of our price range.",
    matches: (item) =>
      item.price !== null &&
      item.price.amount >= 25_000 &&
      item.price.amount <= 50_000,
  },
  {
    slug: "used-printers",
    kind: "printers",
    group: "Condition",
    label: "Used",
    ...titles("Used printer"),
    intro:
      "Used printers for homes, shops and offices. Call or message us to ask about a model, or see it in our shop before you buy.",
    matches: (item) => item.condition === "Used",
  },
  ...BRANDS.map(brandCollection),
  accessoryCollection(
    "Ink Cartridges",
    "Ink cartridges for home and office inkjet printers. Send us your printer model and we will match the right one.",
    titles("Ink cartridge"),
  ),
  accessoryCollection(
    "Toner Cartridges",
    "Toner cartridges for laser printers. Send us your printer model and we will match the right one.",
    titles("Toner cartridge"),
  ),
  accessoryCollection(
    "Paper",
    "Printer paper for home and office use.",
    titles("Printer paper", "Printer paper"),
  ),
];

export function getCollection(slug: string) {
  return COLLECTIONS.find((collection) => collection.slug === slug) ?? null;
}

/** Collections that have at least one product, so menus never lead nowhere. */
export function getStockedCollections(items: CatalogItem[]) {
  return COLLECTIONS.filter((collection) =>
    items.some(
      (item) => item.kind === collection.kind && collection.matches(item),
    ),
  );
}

/**
 * The list for one of a product's own details, such as "HP" or "All-in-One".
 * Null when there is none, or when it would only show the product itself.
 */
export function findCollectionFor(
  detail: string,
  kind: CatalogKind,
  items: CatalogItem[],
) {
  const collection = COLLECTIONS.find(
    (c) => c.kind === kind && c.label.toLowerCase() === detail.toLowerCase(),
  );
  return collection && isWorthIndexing(items.filter(collection.matches))
    ? collection
    : null;
}

/** A list of one repeats that product's own page, so search engines skip it. */
const MIN_ITEMS_FOR_SEARCH = 2;

export function isWorthIndexing(items: CatalogItem[]) {
  return items.length >= MIN_ITEMS_FOR_SEARCH;
}
