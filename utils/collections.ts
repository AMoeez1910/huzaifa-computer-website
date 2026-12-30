import { COLLECTIONS, type Collection } from "@/constants/collections";
import type { CatalogItem, CatalogKind } from "@/types/catalog";
import type { PageLink } from "@/types/navigation";
import { makeCollectionRoute } from "@/utils/routes";

const MIN_ITEMS_FOR_SEARCH = 2;

export const checkIsWorthIndexing = (items: CatalogItem[]) =>
  items.length >= MIN_ITEMS_FOR_SEARCH;

export const getCollection = (slug: string) =>
  COLLECTIONS.find((collection) => collection.slug === slug) ?? null;

export const getCollectionLink = ({ label, slug }: Collection): PageLink => ({
  label,
  href: makeCollectionRoute(slug),
});

export const getStockedCollections = (items: CatalogItem[]) =>
  COLLECTIONS.filter(({ kind, matches }) =>
    items.some((item) => item.kind === kind && matches(item)),
  );

export const getCollectionForDetail = (
  detail: string,
  kind: CatalogKind,
  items: CatalogItem[],
) =>
  COLLECTIONS.find(
    (collection) =>
      collection.kind === kind &&
      collection.label.toLowerCase() === detail.toLowerCase() &&
      checkIsWorthIndexing(items.filter(collection.matches)),
  );

export const getMainCollection = (item: CatalogItem, items: CatalogItem[]) =>
  COLLECTIONS.find(
    ({ kind, group, matches }) =>
      kind === item.kind &&
      (group === "Technology" || group === "Accessories") &&
      matches(item) &&
      checkIsWorthIndexing(items.filter(matches)),
  );
