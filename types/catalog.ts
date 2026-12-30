import type { SerializedEditorState } from "lexical";
import {
  CATALOG_KINDS,
  PRINTER_CONDITIONS,
  SORT_OPTIONS,
} from "@/constants/catalog";
import type { PageLink } from "@/types/navigation";

export type CatalogKind = (typeof CATALOG_KINDS)[number];

export type RichText = SerializedEditorState | string | null;

export interface CatalogRow {
  id: string | number;
  created_at: string;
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
  type?: string | null;
  function?: string | null;
  usage?: string[] | null;
  is_new?: boolean | null;
  is_featured?: boolean | null;
}

export interface Price {
  amount: number;
  original: number | null;
  percentOff: number;
}

export interface CatalogItem {
  kind: CatalogKind;
  id: string;
  slug: string;
  href: string;
  name: string;
  brand: string | null;
  category: string;
  type: string | null;
  function: string | null;
  usage: string[];
  condition: (typeof PRINTER_CONDITIONS)[number] | null;
  isFeatured: boolean;
  soldOut: boolean;
  price: Price | null;
  images: string[];
  worksWith: PageLink[];
  createdAt: string;
  updatedAt: string;
}

export interface CatalogItemDetail extends CatalogItem {
  description: RichText;
}

export interface PrinterToMatch {
  name: string;
  description: string;
}

export interface Facet {
  key: "brand" | "category" | "type" | "function" | "usage" | "condition";
  label: string;
  options: readonly string[];
}

export type SortKey = keyof typeof SORT_OPTIONS;

export interface Filters {
  search: string;
  sort: SortKey;
  offersOnly: boolean;
  selected: Partial<Record<Facet["key"], string[]>>;
}
