"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { ProductRow } from "@/components/admin/product-row";
import { OptionSelect } from "@/components/shared/option-select";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { PRODUCT_TABS, type ProductView } from "@/constants/admin";
import { useProductList } from "@/hooks/use-product-list";
import type { CatalogKind, CatalogRow } from "@/types/catalog";
import { formatProductCount } from "@/utils/catalog";
import { cn } from "@/utils/cn";
import { makeAdminAddRoute, makeAdminProductsRoute } from "@/utils/routes";

interface ProductTableProps {
  kind: CatalogKind;
  rows: CatalogRow[];
}

export const ProductTable = ({ kind, rows }: ProductTableProps) => {
  const { search, setSearch, view, setView, views, visible, change } =
    useProductList(kind, rows);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">Products</h1>
        <Button asChild size="lg">
          <Link href={makeAdminAddRoute(kind)}>
            <Plus aria-hidden />
            Add product
          </Link>
        </Button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex rounded-full border bg-card p-1">
          {PRODUCT_TABS.map((tab) => (
            <Link
              key={tab.kind}
              href={makeAdminProductsRoute(tab.kind)}
              aria-current={tab.kind === kind ? "page" : undefined}
              className={cn("rounded-full px-4 py-1.5 text-sm font-medium", {
                "bg-primary text-primary-foreground": tab.kind === kind,
              })}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <SearchInput
          label="Search products"
          placeholder="Search products"
          value={search}
          onChange={setSearch}
          className="min-w-52"
        />
        <OptionSelect
          aria-label="Filter products"
          className="w-full bg-card data-[size=default]:h-11 sm:w-48"
          value={view}
          onChange={(value) => setView(value as ProductView)}
          options={views}
        />
      </div>

      <div className="mt-4 rounded-xl border bg-card">
        <div className="z-10 flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 rounded-t-xl border-b bg-card px-4 py-2 md:sticky md:top-18">
          <p className="text-sm">{formatProductCount(visible.length)}</p>
          <ColumnNames />
        </div>

        {visible.length === 0 ? (
          <p className="px-4 py-14 text-center text-muted-foreground">
            {rows.length === 0
              ? "No products yet. Add your first one."
              : "No products match."}
          </p>
        ) : (
          <ul className="divide-y">
            {visible.map((row) => (
              <ProductRow
                key={row.id}
                kind={kind}
                row={row}
                onChange={(patch) => change(row.id, patch)}
              />
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

const ColumnNames = () => (
  <div
    className="ml-auto hidden gap-x-4 text-xs text-muted-foreground lg:flex"
    aria-hidden
  >
    <span className="w-28">Price</span>
    <span className="w-14">In stock</span>
    <span className="w-18">On website</span>
    <span className="w-16" />
  </div>
);
