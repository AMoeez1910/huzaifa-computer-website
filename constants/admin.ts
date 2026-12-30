import { ACCESSORY_CATEGORIES } from "@/constants/catalog";
import type { CatalogKind, CatalogRow } from "@/types/catalog";
import type { Option } from "@/types/option";

export const MAX_PHOTOS = 6;
export const MAX_NAME_LENGTH = 120;
export const MAX_DISCOUNT = 90;

export const PRINTER = "Printer";

export const ACCESSORY_CHOICES: Option[] = ACCESSORY_CATEGORIES.map(
  (value) => ({ value, label: value.replace(" Cartridges", "") }),
);

export const NAME_EXAMPLES: Record<string, string> = {
  [PRINTER]: "HP LaserJet Pro M404dn",
  "Toner Cartridges": "HP 85A Black Toner (CE285A)",
  "Ink Cartridges": "Epson 003 Black Ink",
  Paper: "A4 Paper 70gsm, 500 sheets",
};

export const PRODUCT_TABS: { kind: CatalogKind; label: string }[] = [
  { kind: "printers", label: "Printers" },
  { kind: "accessories", label: "Toner, ink and paper" },
];

export const PRODUCT_VIEWS = {
  all: { label: "All products", matches: () => true },
  discounted: {
    label: "With a discount",
    matches: (row: CatalogRow) => Boolean(row.discount),
  },
  soldOut: {
    label: "Out of stock",
    matches: (row: CatalogRow) => Boolean(row.sold_out),
  },
  hidden: { label: "Hidden", matches: (row: CatalogRow) => !row.is_active },
} as const;

export type ProductView = keyof typeof PRODUCT_VIEWS;

export const EVERY_BRAND = "all-brands";
