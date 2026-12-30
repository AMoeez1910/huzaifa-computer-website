import { FACETS, SORT_OPTIONS } from "@/constants/catalog";
import type {
  CatalogItem,
  CatalogKind,
  Facet,
  Filters,
  SortKey,
} from "@/types/catalog";

export const EMPTY_FILTERS: Filters = {
  search: "",
  sort: "newest",
  offersOnly: false,
  selected: {},
};

export type SearchParams = Record<string, string | string[] | undefined>;

const toArray = (value: string | string[] | undefined) =>
  value === undefined ? [] : [value].flat();

export const parseFilters = (
  kind: CatalogKind,
  params: SearchParams,
): Filters => {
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
};

export const toQueryString = (filters: Filters) => {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.offersOnly) params.set("offers", "true");
  for (const [key, values] of Object.entries(filters.selected)) {
    values.forEach((value) => params.append(key, value));
  }
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  const query = params.toString();
  return query && `?${query}`;
};

const getAmount = (item: CatalogItem) => item.price?.amount ?? Infinity;

const COMPARE: Record<SortKey, (a: CatalogItem, b: CatalogItem) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  "price-low": (a, b) => getAmount(a) - getAmount(b),
  "price-high": (a, b) => (b.price?.amount ?? 0) - (a.price?.amount ?? 0),
  name: (a, b) => a.name.localeCompare(b.name, "en", { numeric: true }),
};

export const applyFilters = (items: CatalogItem[], filters: Filters) => {
  const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);

  return items
    .filter((item) => {
      const printers = item.worksWith.map(({ label }) => label).join(" ");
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
        Object.entries(filters.selected).every(
          ([key, wanted]) =>
            wanted.length === 0 ||
            [item[key as Facet["key"]]]
              .flat()
              .some((value) => value && wanted.includes(value)),
        )
      );
    })
    .sort(
      (a, b) =>
        Number(a.soldOut) - Number(b.soldOut) || COMPARE[filters.sort](a, b),
    );
};

export const getUsefulFacets = (kind: CatalogKind, items: CatalogItem[]) =>
  FACETS[kind]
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
