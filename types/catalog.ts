import type { SerializedEditorState } from "lexical";

export const CATALOG_KINDS = ["printers", "accessories"] as const;
export type CatalogKind = (typeof CATALOG_KINDS)[number];

/** Rich text is stored as Lexical JSON, either serialised or as an object. */
export type RichText = SerializedEditorState | string | null;

/** A row of the `printers` or `accessories` table. */
export interface CatalogRow {
  id: string | number;
  created_at: string;
  /** Missing until the migration that adds it has run. */
  updated_at?: string;
  name: string;
  brand: string | null;
  category: string;
  price: number | null;
  discount: number | null;
  description: RichText;
  main_image: string | null;
  images: string[] | null;
  sold_out: boolean | null;
  is_active: boolean | null;
  // Printers only
  type?: string | null;
  function?: string | null;
  usage?: string[] | null;
  is_new?: boolean | null;
  is_featured?: boolean | null;
}

export interface Price {
  /** What the customer pays. */
  amount: number;
  /** The price before the discount, or null when there is no discount. */
  original: number | null;
  /** Whole-number discount, 0 when there is none. */
  percentOff: number;
}

/** What the storefront renders. Built from a row by `toCatalogItem`. */
export interface CatalogItem {
  kind: CatalogKind;
  id: string;
  href: string;
  name: string;
  brand: string | null;
  category: string;
  type: string | null;
  function: string | null;
  usage: string[];
  condition: "New" | "Used" | null;
  isFeatured: boolean;
  soldOut: boolean;
  price: Price | null;
  images: string[];
  /** Printers this cartridge fits. Empty for everything else. */
  worksWith: { name: string; href: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface CatalogItemDetail extends CatalogItem {
  description: RichText;
}
