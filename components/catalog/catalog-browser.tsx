"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/catalog/product-card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { track } from "@/lib/analytics";
import { functionLabel } from "@/lib/catalog-options";
import {
  EMPTY_FILTERS,
  SORT_OPTIONS,
  applyFilters,
  getUsefulFacets,
  parseFilters,
  toQueryString,
  type Filters,
  type SortKey,
} from "@/lib/catalog-filters";
import type { CatalogItem, CatalogKind } from "@/types/catalog";

const EAGER_IMAGES = 4;

export function CatalogBrowser({
  kind,
  items,
  initialFilters,
}: {
  kind: CatalogKind;
  items: CatalogItem[];
  /** Left out on pages built ahead of time, which read the address instead. */
  initialFilters?: Filters;
}) {
  const [filters, setFilters] = useState(initialFilters ?? EMPTY_FILTERS);
  const facets = useMemo(() => getUsefulFacets(kind, items), [kind, items]);
  const visible = useMemo(() => applyFilters(items, filters), [items, filters]);
  const hasOffers = items.some(
    (item) => !item.soldOut && item.price?.original,
  );

  const activeCount =
    Number(filters.offersOnly) +
    Object.values(filters.selected).reduce((sum, v) => sum + v.length, 0);
  const isFiltered = activeCount > 0 || filters.search.trim() !== "";

  function update(change: Partial<Filters>) {
    const next = { ...filters, ...change };
    setFilters(next);
    // Keep the address shareable without a navigation for every keystroke.
    window.history.replaceState(
      null,
      "",
      window.location.pathname + toQueryString(next),
    );
  }

  // Keeps the filters after a reload, the back button or a shared link.
  const readsAddress = !initialFilters;
  useEffect(() => {
    if (!readsAddress || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);
    const values = Object.fromEntries(
      [...params.keys()].map((key) => [key, params.getAll(key)]),
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    setFilters(parseFilters(kind, values));
  }, [kind, readsAddress]);

  useEffect(() => {
    const term = filters.search.trim();
    if (term.length < 3) return;
    const timer = setTimeout(
      () => track("search", { search_term: term, results: visible.length }),
      1200,
    );
    return () => clearTimeout(timer);
  }, [filters.search, visible.length]);

  function toggle(key: (typeof facets)[number]["key"], value: string) {
    const current = filters.selected[key] ?? [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    const selected = { ...filters.selected, [key]: next };
    if (next.length === 0) delete selected[key];
    update({ selected });
  }

  const clear = () => update({ ...EMPTY_FILTERS, sort: filters.sort });

  const renderFacets = (idPrefix: string) => (
    <div className="space-y-6">
      {hasOffers && (
        <FilterOption
          id={`${idPrefix}-offers`}
          label="On offer"
          checked={filters.offersOnly}
          onChange={() => update({ offersOnly: !filters.offersOnly })}
        />
      )}
      {facets.map((facet) => (
        <fieldset key={facet.key}>
          <legend className="pb-1 font-semibold">{facet.label}</legend>
          {facet.options.map(({ value, count }) => (
            <FilterOption
              key={value}
              id={`${idPrefix}-${facet.key}-${value}`}
              label={facet.key === "function" ? functionLabel(value)! : value}
              count={count}
              checked={filters.selected[facet.key]?.includes(value) ?? false}
              onChange={() => toggle(facet.key, value)}
            />
          ))}
        </fieldset>
      ))}
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[13rem_1fr] lg:gap-10">
      <aside className="hidden lg:block" aria-label="Filters">
        {/* The scroll bar only shows while the filters are in use. */}
        <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-3 pb-4 not-hover:not-focus-within:[scrollbar-color:transparent_transparent]">
          {renderFacets("side")}
        </div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="relative min-w-full flex-1 sm:min-w-64">
            <Search
              className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={filters.search}
              onChange={(event) => update({ search: event.target.value })}
              placeholder={
                kind === "printers"
                  ? "Search by model, like M404dn"
                  : "Search by toner or printer model"
              }
              aria-label={`Search ${kind}`}
              className="h-11 bg-card pl-10"
            />
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                className="h-11 flex-1 rounded-md! lg:hidden"
              >
                <SlidersHorizontal aria-hidden />
                Filters
                {activeCount > 0 && ` (${activeCount})`}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85%] gap-0">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription className="sr-only">
                  Narrow down the list of {kind}
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-4 pb-6">
                {renderFacets("sheet")}
              </div>
              <div className="flex gap-2 border-t p-4">
                {isFiltered && (
                  <Button variant="outline" size="lg" onClick={clear}>
                    Clear
                  </Button>
                )}
                <SheetClose asChild>
                  <Button size="lg" className="flex-1">
                    Show {visible.length}{" "}
                    {visible.length === 1 ? "product" : "products"}
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>

          <Select
            value={filters.sort}
            onValueChange={(sort) => update({ sort: sort as SortKey })}
          >
            <SelectTrigger
              aria-label="Sort by"
              className="flex-1 bg-card data-[size=default]:h-11 sm:w-48 sm:flex-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-h-12 items-center gap-3 py-2 text-sm text-muted-foreground">
          <p aria-live="polite">
            {visible.length} {visible.length === 1 ? "product" : "products"}
          </p>
          {isFiltered && (
            <Button variant="link" size="sm" onClick={clear}>
              Clear filters
            </Button>
          )}
        </div>

        {visible.length > 0 ? (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3">
            {visible.map((item, index) => (
              <li key={item.id}>
                <ProductCard item={item} eager={index < EAGER_IMAGES} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border bg-card px-6 py-16 text-center">
            <p className="text-lg font-semibold">Nothing matches</p>
            <p className="mt-1 text-muted-foreground">
              Try fewer filters, or message us the model you need.
            </p>
            {isFiltered && (
              <Button variant="outline" className="mt-5" onClick={clear}>
                Clear filters
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterOption({
  id,
  label,
  count,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex min-h-10 cursor-pointer items-center gap-3 lg:min-h-8 lg:text-sm"
    >
      <Checkbox id={id} checked={checked} onCheckedChange={onChange} />
      {label}
      {count !== undefined && (
        <span className="ml-auto text-muted-foreground tabular-nums">
          {count}
        </span>
      )}
    </label>
  );
}
