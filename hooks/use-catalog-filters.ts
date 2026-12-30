import { useEffect, useMemo, useState } from "react";
import type { CatalogItem, CatalogKind, Facet, Filters } from "@/types/catalog";
import { track } from "@/utils/analytics";
import {
  applyFilters,
  EMPTY_FILTERS,
  getUsefulFacets,
  parseFilters,
  toQueryString,
} from "@/utils/catalog-filters";

const SEARCH_EVENT_DELAY = 1200;
const MIN_SEARCH_LENGTH = 3;

interface UseCatalogFiltersParams {
  kind: CatalogKind;
  items: CatalogItem[];
  initialFilters?: Filters;
}

export const useCatalogFilters = ({
  kind,
  items,
  initialFilters,
}: UseCatalogFiltersParams) => {
  const [filters, setFilters] = useState(initialFilters ?? EMPTY_FILTERS);
  const facets = useMemo(() => getUsefulFacets(kind, items), [kind, items]);
  const visible = useMemo(() => applyFilters(items, filters), [items, filters]);

  const hasOffers = items.some((item) => !item.soldOut && item.price?.original);
  const activeCount =
    Number(filters.offersOnly) + Object.values(filters.selected).flat().length;
  const isFiltered = activeCount > 0 || filters.search.trim() !== "";

  const shouldReadAddress = !initialFilters;
  useEffect(() => {
    if (!shouldReadAddress || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);
    const values = Object.fromEntries(
      [...params.keys()].map((key) => [key, params.getAll(key)]),
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    setFilters(parseFilters(kind, values));
  }, [kind, shouldReadAddress]);

  useEffect(() => {
    const term = filters.search.trim();
    if (term.length < MIN_SEARCH_LENGTH) return;
    const timer = setTimeout(
      () => track("search", { search_term: term, results: visible.length }),
      SEARCH_EVENT_DELAY,
    );
    return () => clearTimeout(timer);
  }, [filters.search, visible.length]);

  const update = (change: Partial<Filters>) => {
    const next = { ...filters, ...change };
    setFilters(next);
    window.history.replaceState(
      null,
      "",
      window.location.pathname + toQueryString(next),
    );
  };

  const toggle = (key: Facet["key"], value: string) => {
    const current = filters.selected[key] ?? [];
    const next = current.includes(value)
      ? current.filter((other) => other !== value)
      : [...current, value];
    update({ selected: { ...filters.selected, [key]: next } });
  };

  const clear = () => update({ ...EMPTY_FILTERS, sort: filters.sort });

  return {
    filters,
    facets,
    hasOffers,
    visible,
    activeCount,
    isFiltered,
    update,
    toggle,
    clear,
  };
};
