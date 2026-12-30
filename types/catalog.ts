import type { SerializedEditorState } from "lexical";

export const CATALOG_KINDS = ["printers", "accessories"] as const;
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
  worksWith: { name: string; href: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface CatalogItemDetail extends CatalogItem {
  description: RichText;
}
