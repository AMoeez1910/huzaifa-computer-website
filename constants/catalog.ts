import type { Facet } from "@/types/catalog";

export const CATALOG_KINDS = ["printers", "accessories"] as const;

export const PRINTER_CATEGORIES = ["Inkjet", "LaserJet", "Scanner"] as const;
export const PRINTER_TYPES = ["Color", "Black and White"] as const;
export const PRINTER_USAGES = ["Home", "Business", "Enterprise"] as const;
export const PRINTER_CONDITIONS = ["New", "Used"] as const;
export const PRINTER_FUNCTIONS = [
  "Printer",
  "Printer-Scanner",
  "All-in-One",
  "Scan",
] as const;

export const FUNCTION_LABELS: Record<string, string> = {
  Printer: "Print only",
  "Printer-Scanner": "Print and scan",
  Scan: "Scan only",
};

export const ACCESSORY_CATEGORIES = [
  "Toner Cartridges",
  "Ink Cartridges",
  "Paper",
] as const;
export const CARTRIDGE_CATEGORIES = ["Toner Cartridges", "Ink Cartridges"];

export const BRANDS = [
  "HP",
  "Canon",
  "Epson",
  "Pantum",
  "Samsung",
  "Ricoh",
] as const;

const BRAND_FACET: Facet = { key: "brand", label: "Brand", options: BRANDS };

export const FACETS: Record<(typeof CATALOG_KINDS)[number], Facet[]> = {
  printers: [
    BRAND_FACET,
    { key: "category", label: "Technology", options: PRINTER_CATEGORIES },
    { key: "type", label: "Print color", options: PRINTER_TYPES },
    { key: "function", label: "Functions", options: PRINTER_FUNCTIONS },
    { key: "usage", label: "Used for", options: PRINTER_USAGES },
    { key: "condition", label: "Condition", options: PRINTER_CONDITIONS },
  ],
  accessories: [
    { key: "category", label: "Type", options: ACCESSORY_CATEGORIES },
    BRAND_FACET,
  ],
};

export const SORT_OPTIONS = {
  newest: "Newest first",
  "price-low": "Price, low to high",
  "price-high": "Price, high to low",
  name: "Name, A to Z",
} as const;
