import type { CatalogItem, CatalogKind } from "@/types/catalog";

export type CollectionGroup = "Brand" | "Technology" | "Use" | "Accessories";

export interface Collection {
  slug: string;
  kind: CatalogKind;
  group: CollectionGroup;
  /** Short name for menus and links. */
  label: string;
  /** Page heading. */
  title: string;
  intro: string;
  matches: (item: CatalogItem) => boolean;
}

const brandCollection = (brand: string): Collection => ({
  slug: `${brand.toLowerCase()}-printers`,
  kind: "printers",
  group: "Brand",
  label: brand,
  title: `${brand} printers in Lahore`,
  intro: `${brand} printers in stock at our shop in Hafeez Centre, with prices in PKR. Call or message us to check a model before you visit.`,
  matches: (item) => item.brand === brand,
});

const accessoryCollection = (
  category: string,
  intro: string,
  name = category,
): Collection => ({
  slug: category.toLowerCase().replace(/ /g, "-"),
  kind: "accessories",
  group: "Accessories",
  label: category,
  title: `${name} in Lahore`,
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
    title: "LaserJet printers in Lahore",
    intro:
      "Laser printers for fast, sharp text and heavy monthly use. Compare prices online, then call or message to order.",
    matches: (item) => item.category === "LaserJet",
  },
  {
    slug: "inkjet-printers",
    kind: "printers",
    group: "Technology",
    label: "Inkjet",
    title: "Inkjet printers in Lahore",
    intro:
      "Inkjet and ink tank printers for color documents and photos at home or in a small office.",
    matches: (item) => item.category === "Inkjet",
  },
  {
    slug: "scanners",
    kind: "printers",
    group: "Technology",
    label: "Scanners",
    title: "Scanners in Lahore",
    intro: "Document and flatbed scanners for home and office use.",
    matches: (item) => item.category === "Scanner",
  },
  {
    slug: "color-printers",
    kind: "printers",
    group: "Technology",
    label: "Color",
    title: "Color printers in Lahore",
    intro:
      "Color laser and inkjet printers for presentations, marketing material and photos.",
    matches: (item) => item.type === "Color",
  },
  {
    slug: "black-and-white-printers",
    kind: "printers",
    group: "Technology",
    label: "Black and white",
    title: "Black and white printers in Lahore",
    intro:
      "Mono printers with a low cost per page, suited to invoices, reports and everyday documents.",
    matches: (item) => item.type === "Black and White",
  },
  {
    slug: "all-in-one-printers",
    kind: "printers",
    group: "Technology",
    label: "All-in-one",
    title: "All-in-one printers in Lahore",
    intro: "Print, scan and copy from one machine.",
    matches: (item) => item.function === "All-in-One",
  },
  {
    slug: "home-printers",
    kind: "printers",
    group: "Use",
    label: "Home",
    title: "Home printers in Lahore",
    intro: "Compact printers for homework, forms and everyday printing.",
    matches: (item) => item.usage.includes("Home"),
  },
  {
    slug: "office-printers",
    kind: "printers",
    group: "Use",
    label: "Business",
    title: "Office printers in Lahore",
    intro: "Printers for small and medium offices that print every day.",
    matches: (item) => item.usage.includes("Business"),
  },
  {
    slug: "enterprise-printers",
    kind: "printers",
    group: "Use",
    label: "Enterprise",
    title: "Enterprise printers in Lahore",
    intro: "High-volume printers for busy departments and shared networks.",
    matches: (item) => item.usage.includes("Enterprise"),
  },
  ...["HP", "Epson", "Canon", "Pantum", "Samsung", "Ricoh"].map(
    brandCollection,
  ),
  accessoryCollection(
    "Ink Cartridges",
    "Ink cartridges for home and office inkjet printers. Send us your printer model and we will match the right one.",
  ),
  accessoryCollection(
    "Toner Cartridges",
    "Toner cartridges for laser printers. Send us your printer model and we will match the right one.",
  ),
  accessoryCollection(
    "Paper",
    "Printer paper for home and office use.",
    "Printer paper",
  ),
];

export function getCollection(slug: string) {
  return COLLECTIONS.find((collection) => collection.slug === slug) ?? null;
}

/** Collections that have at least one product, so menus never lead nowhere. */
export function getStockedCollections(items: CatalogItem[]) {
  return COLLECTIONS.filter((collection) =>
    items.some((item) => item.kind === collection.kind && collection.matches(item)),
  );
}
