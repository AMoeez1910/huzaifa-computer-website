"use client";

import { SlidersHorizontal } from "lucide-react";
import { FilterPanel } from "@/components/catalog/filter-panel";
import { ProductCard } from "@/components/catalog/product-card";
import { OptionSelect } from "@/components/shared/option-select";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SORT_OPTIONS } from "@/constants/catalog";
import { useCatalogFilters } from "@/hooks/use-catalog-filters";
import type {
  CatalogItem,
  CatalogKind,
  Filters,
  SortKey,
} from "@/types/catalog";
import { formatProductCount } from "@/utils/catalog";

const EAGER_IMAGES = 4;

const SEARCH_PLACEHOLDERS: Record<CatalogKind, string> = {
  printers: "Search by model, like M404dn",
  accessories: "Search by toner or printer model",
};

const SORT_CHOICES = Object.entries(SORT_OPTIONS).map(([value, label]) => ({
  value,
  label,
}));

interface CatalogBrowserProps {
  kind: CatalogKind;
  items: CatalogItem[];
  initialFilters?: Filters;
}

export const CatalogBrowser = ({
  kind,
  items,
  initialFilters,
}: CatalogBrowserProps) => {
  const catalog = useCatalogFilters({ kind, items, initialFilters });
  const { filters, visible, activeCount, isFiltered, update, clear } = catalog;

  return (
    <div className="lg:grid lg:grid-cols-[13rem_1fr] lg:gap-10">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-3 pb-4 not-hover:not-focus-within:[scrollbar-color:transparent_transparent]">
          <FilterPanel idPrefix="side" catalog={catalog} />
        </div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <SearchInput
            label={`Search ${kind}`}
            placeholder={SEARCH_PLACEHOLDERS[kind]}
            value={filters.search}
            onChange={(search) => update({ search })}
            className="min-w-full sm:min-w-64"
          />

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
                <FilterPanel idPrefix="sheet" catalog={catalog} />
              </div>
              <div className="flex gap-2 border-t p-4">
                {isFiltered && (
                  <Button variant="outline" size="lg" onClick={clear}>
                    Clear
                  </Button>
                )}
                <SheetClose asChild>
                  <Button size="lg" className="flex-1">
                    Show {formatProductCount(visible.length)}
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>

          <OptionSelect
            aria-label="Sort by"
            className="flex-1 bg-card data-[size=default]:h-11 sm:w-48 sm:flex-none"
            value={filters.sort}
            onChange={(sort) => update({ sort: sort as SortKey })}
            options={SORT_CHOICES}
          />
        </div>

        <div className="flex min-h-12 items-center gap-3 py-2 text-sm text-muted-foreground">
          <p aria-live="polite">{formatProductCount(visible.length)}</p>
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
                <ProductCard item={item} isEager={index < EAGER_IMAGES} />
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
};
