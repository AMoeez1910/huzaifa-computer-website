import {
  BRANDS,
  CATALOG_KINDS,
  FUNCTION_LABELS,
  PRINTER_CATEGORIES,
} from "@/constants/catalog";

export const toCatalogKind = (value: string | undefined) =>
  CATALOG_KINDS.find((kind) => kind === value);

export const getFunctionLabel = (value: string) =>
  FUNCTION_LABELS[value] ?? value;

export const formatProductCount = (count: number) =>
  `${count} ${count === 1 ? "product" : "products"}`;

export const readProductName = (name: string) => {
  const says = (word: string) => new RegExp(`\\b${word}\\b`, "i").test(name);
  return {
    brand: BRANDS.find(says) ?? "",
    technology: PRINTER_CATEGORIES.find(says) ?? "",
    type: says("Color") ? "Color" : "",
  };
};
