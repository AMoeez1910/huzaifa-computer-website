"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { updateProduct } from "@/app/admin/actions";
import { runAction } from "@/components/admin/run-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { ProductPatch } from "@/lib/product-schema";
import { cn } from "@/lib/utils";
import type { CatalogKind, CatalogRow } from "@/types/catalog";

const VIEWS = {
  all: { label: "All products", matches: () => true },
  discounted: {
    label: "With a discount",
    matches: (row: CatalogRow) => Boolean(row.discount),
  },
  soldOut: {
    label: "Sold out",
    matches: (row: CatalogRow) => Boolean(row.sold_out),
  },
  hidden: { label: "Hidden", matches: (row: CatalogRow) => !row.is_active },
} as const;
type View = keyof typeof VIEWS;

const TABS: { kind: CatalogKind; label: string }[] = [
  { kind: "printers", label: "Printers" },
  { kind: "accessories", label: "Toner, ink and paper" },
];

export function ProductTable({
  kind,
  rows,
}: {
  kind: CatalogKind;
  rows: CatalogRow[];
}) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<View>("all");
  const [, startTransition] = useTransition();
  const [current, applyPatch] = useOptimistic(
    rows,
    (state, { id, patch }: { id: CatalogRow["id"]; patch: ProductPatch }) =>
      state.map((row) => (row.id === id ? { ...row, ...patch } : row)),
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return current.filter(
      (row) =>
        VIEWS[view].matches(row) &&
        `${row.name} ${row.brand} ${row.category}`.toLowerCase().includes(term),
    );
  }, [current, search, view]);

  function change(id: CatalogRow["id"], patch: ProductPatch) {
    startTransition(async () => {
      applyPatch({ id, patch });
      const result = await runAction(updateProduct(kind, id, patch));
      if (result.ok) toast.success("Saved");
      else toast.error(result.message);
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">Products</h1>
        <Button asChild size="lg">
          <Link href={`/admin/dashboard/${kind}/add`}>
            <Plus aria-hidden />
            Add product
          </Link>
        </Button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex rounded-full border bg-card p-1">
          {TABS.map((tab) => (
            <Link
              key={tab.kind}
              href={`/admin/dashboard?tab=${tab.kind}`}
              aria-current={tab.kind === kind ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium",
                tab.kind === kind && "bg-primary text-primary-foreground",
              )}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <div className="relative min-w-52 flex-1">
          <Search
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="h-10 bg-card pl-9"
          />
        </div>
        <Select value={view} onValueChange={(value) => setView(value as View)}>
          <SelectTrigger
            aria-label="Filter products"
            className="w-48 bg-card data-[size=default]:h-10"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(VIEWS).map(([value, { label, matches }]) => (
              <SelectItem key={value} value={value}>
                {label} ({current.filter(matches).length})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-4 rounded-xl border bg-card">
        {/* Stays under the page header (h-18) while the products scroll. */}
        <div className="z-10 flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 rounded-t-xl border-b bg-card px-4 py-2 md:sticky md:top-18">
          <p className="text-sm">
            {visible.length} {visible.length === 1 ? "product" : "products"}
          </p>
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
}

/** Names the columns once on wide screens. Phones show them on each product. */
function ColumnNames() {
  return (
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
}

function ProductRow({
  kind,
  row,
  onChange,
}: {
  kind: CatalogKind;
  row: CatalogRow;
  onChange: (patch: ProductPatch) => void;
}) {
  const editUrl = `/admin/dashboard/${kind}/edit/${row.id}`;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
      <div className="relative size-14 shrink-0 overflow-hidden rounded-md border bg-white">
        {row.main_image && (
          <Image
            src={row.main_image}
            alt=""
            fill
            sizes="56px"
            className="object-contain p-0.5"
          />
        )}
      </div>
      <div className="min-w-0 flex-1 basis-40">
        <Link href={editUrl} className="font-medium hover:underline">
          {row.name}
        </Link>
        <p className="text-sm text-muted-foreground">
          {[
            row.brand,
            row.category,
            row.discount ? `${row.discount}% off` : null,
          ]
            .filter(Boolean)
            .join(", ")}
        </p>
      </div>

      <div className="flex w-full items-end gap-x-3 lg:w-auto lg:items-center lg:gap-x-4">
        <PriceCell
          key={row.price}
          name={row.name}
          price={row.price}
          canBeEmpty={kind === "accessories"}
          onSave={(price) => onChange({ price })}
        />
        <SwitchCell
          label="In stock"
          className="lg:w-14"
          name={row.name}
          checked={!row.sold_out}
          onChange={(inStock) => onChange({ sold_out: !inStock })}
        />
        <SwitchCell
          label="On website"
          className="lg:w-18"
          name={row.name}
          checked={Boolean(row.is_active)}
          onChange={(is_active) => onChange({ is_active })}
        />
        <Button asChild variant="outline" className="ml-auto w-16">
          <Link href={editUrl} aria-label={`Edit ${row.name}`}>
            Edit
          </Link>
        </Button>
      </div>
    </li>
  );
}

/** A price that saves when the admin leaves the field or presses Enter. */
function PriceCell({
  name,
  price,
  canBeEmpty,
  onSave,
}: {
  name: string;
  price: number | null;
  /** Accessories without a price show "Ask for price". */
  canBeEmpty: boolean;
  onSave: (price: number | null) => void;
}) {
  return (
    <label className="text-xs text-muted-foreground">
      <span className="mb-1 block lg:hidden">Price</span>
      <Input
        type="number"
        inputMode="numeric"
        min={1}
        defaultValue={price ?? ""}
        placeholder={canBeEmpty ? "Ask" : undefined}
        aria-label={`Price for ${name}`}
        className="h-9 w-24 text-foreground lg:w-28 tabular-nums"
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        onBlur={(event) => {
          const field = event.currentTarget;
          if (field.value === String(price ?? "")) return;
          if (field.value === "" && canBeEmpty && !field.validity.badInput) {
            onSave(null);
            return;
          }
          if (field.value === "" || !field.reportValidity()) {
            field.value = String(price ?? "");
            return;
          }
          onSave(field.valueAsNumber);
        }}
      />
    </label>
  );
}

function SwitchCell({
  label,
  name,
  checked,
  className,
  onChange,
}: {
  label: string;
  name: string;
  checked: boolean;
  className: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={cn("text-xs text-muted-foreground", className)}>
      <span className="mb-1 block lg:hidden">{label}</span>
      <span className="flex h-9 items-center">
        <Switch
          checked={checked}
          onCheckedChange={onChange}
          aria-label={`${label}: ${name}`}
        />
      </span>
    </label>
  );
}
