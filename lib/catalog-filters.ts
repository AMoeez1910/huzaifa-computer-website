import {
  ACCESSORY_CATEGORIES,
  BRANDS,
  PRINTER_CATEGORIES,
  PRINTER_FUNCTIONS,
  PRINTER_TYPES,
  PRINTER_USAGES,
} from "@/lib/catalog-options";
import type { CatalogItem, CatalogKind } from "@/types/catalog";

interface Facet {
  /** Also the query string name. */
  key: "brand" | "category" | "type" | "function" | "usage" | "condition";
  label: string;
  options: readonly string[];
}

const BRAND_FACET: Facet = { key: "brand", label: "Brand", options: BRANDS };

const FACETS: Record<CatalogKind, Facet[]> = {
  printers: [
    BRAND_FACET,
    { key: "category", label: "Technology", options: PRINTER_CATEGORIES },
    { key: "type", label: "Print color", options: PRINTER_TYPES },
    { key: "function", label: "Functions", options: PRINTER_FUNCTIONS },
    { key: "usage", label: "Used for", options: PRINTER_USAGES },
    { key: "condition", label: "Condition", options: ["New", "Used"] },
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
export type SortKey = keyof typeof SORT_OPTIONS;

export interface Filters {
  search: string;
  sort: SortKey;
  offersOnly: boolean;
  selected: Partial<Record<Facet["key"], string[]>>;
}

export const EMPTY_FILTERS: Filters = {
  search: "",
  sort: "newest",
  offersOnly: false,
  selected: {},
};

export type SearchParams = Record<string, string | string[] | undefined>;

const toArray = (value: string | string[] | undefined) =>
  value === undefined ? [] : [value].flat();

/** Reads filters from the URL, ignoring unknown values and letter case. */
export function parseFilters(kind: CatalogKind, params: SearchParams): Filters {
  const selected: Filters["selected"] = {};
  for (const facet of FACETS[kind]) {
    const wanted = toArray(params[facet.key]).map((v) => v.toLowerCase());
    const values = facet.options.filter((o) =>
      wanted.includes(o.toLowerCase()),
    );
    if (values.length) selected[facet.key] = values;
  }
  const sort = String(params.sort);
  return {
    search: toArray(params.search)[0] ?? "",
    sort: Object.hasOwn(SORT_OPTIONS, sort) ? (sort as SortKey) : "newest",
    offersOnly: params.offers === "true",
    selected,
  };
}

export function toQueryString(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.offersOnly) params.set("offers", "true");
  for (const [key, values] of Object.entries(filters.selected)) {
    values.forEach((value) => params.append(key, value));
  }
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  const query = params.toString();
  return query && `?${query}`;
}

const priceOf = (item: CatalogItem) => item.price?.amount ?? Infinity;

const COMPARE: Record<SortKey, (a: CatalogItem, b: CatalogItem) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  "price-low": (a, b) => priceOf(a) - priceOf(b),
  "price-high": (a, b) => (b.price?.amount ?? 0) - (a.price?.amount ?? 0),
  name: (a, b) => a.name.localeCompare(b.name, "en", { numeric: true }),
};

export function applyFilters(items: CatalogItem[], filters: Filters) {
  const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);

  return items
    .filter((item) => {
      const printers = item.worksWith.map(({ name }) => name).join(" ");
      // Joining an array skips details that are missing.
      const text = [
        item.name,
        item.brand,
        item.category,
        item.type,
        item.function,
        printers,
      ]
        .join(" ")
        .toLowerCase();
      return (
        words.every((word) => text.includes(word)) &&
        (!filters.offersOnly || Boolean(item.price?.original)) &&
        Object.entries(filters.selected).every(([key, wanted]) =>
          [item[key as Facet["key"]]]
            .flat()
            .some((v) => v && wanted.includes(v)),
        )
      );
    })
    .sort(
      (a, b) =>
        Number(a.soldOut) - Number(b.soldOut) || COMPARE[filters.sort](a, b),
    );
}

/** Facets with only the options that exist in these items. */
export function getUsefulFacets(kind: CatalogKind, items: CatalogItem[]) {
  return FACETS[kind]
    .map((facet) => ({
      ...facet,
      options: facet.options
        .map((value) => ({
          value,
          count: items.filter((item) =>
            [item[facet.key]].flat().includes(value),
          ).length,
        }))
        .filter((option) => option.count > 0),
    }))
    .filter((facet) => facet.options.length > 1);
}
