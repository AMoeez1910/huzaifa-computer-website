"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Copy, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteProduct,
  updateProducts,
  type ActionResult,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { richTextToPlain } from "@/lib/rich-text";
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
  noDescription: {
    label: "No description",
    matches: (row: CatalogRow) => !richTextToPlain(row.description),
  },
} as const;
type View = keyof typeof VIEWS;

const TABS: { kind: CatalogKind; label: string }[] = [
  { kind: "printers", label: "Printers" },
  { kind: "accessories", label: "Accessories" },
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
  const [selected, setSelected] = useState<ReadonlySet<CatalogRow["id"]>>(
    new Set(),
  );
  const [toDelete, setToDelete] = useState<CatalogRow | null>(null);
  const [isPending, startTransition] = useTransition();
  const [current, applyPatch] = useOptimistic(
    rows,
    (state, { ids, patch }: { ids: CatalogRow["id"][]; patch: ProductPatch }) =>
      state.map((row) => (ids.includes(row.id) ? { ...row, ...patch } : row)),
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return current.filter(
      (row) =>
        VIEWS[view].matches(row) &&
        `${row.name} ${row.brand} ${row.category}`.toLowerCase().includes(term),
    );
  }, [current, search, view]);
  // Bulk changes only ever touch rows the admin can see.
  const chosen = visible.filter((row) => selected.has(row.id)).map((r) => r.id);

  function report(result: ActionResult, success: string) {
    if (result.ok) toast.success(success);
    else toast.error(result.message);
  }

  function change(ids: CatalogRow["id"][], patch: ProductPatch) {
    startTransition(async () => {
      applyPatch({ ids, patch });
      const count = ids.length === 1 ? "Saved" : `${ids.length} products saved`;
      report(await updateProducts(kind, ids, patch), count);
    });
  }

  function confirmDelete() {
    if (!toDelete) return;
    startTransition(async () => {
      report(await deleteProduct(kind, toDelete.id), `Deleted ${toDelete.name}`);
      setToDelete(null);
    });
  }

  function toggleSelected(id: CatalogRow["id"]) {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    setSelected(next);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">Products</h1>
        <Button asChild size="lg">
          <Link href={`/admin/dashboard/${kind}/add`}>
            <Plus aria-hidden />
            Add {kind === "printers" ? "printer" : "accessory"}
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
          <label className="flex items-center gap-3 text-sm">
            <Checkbox
              aria-label="Select all shown products"
              checked={
                chosen.length > 0 &&
                (chosen.length === visible.length || "indeterminate")
              }
              onCheckedChange={(checked) =>
                setSelected(new Set(checked ? visible.map((r) => r.id) : []))
              }
            />
            {chosen.length > 0
              ? `${chosen.length} selected`
              : `${visible.length} ${visible.length === 1 ? "product" : "products"}`}
          </label>
          {chosen.length > 0 && (
            <BulkActions
              disabled={isPending}
              onChange={(patch) => change(chosen, patch)}
            />
          )}
          <ColumnNames kind={kind} />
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
                isSelected={selected.has(row.id)}
                onSelect={() => toggleSelected(row.id)}
                onChange={(patch) => change([row.id], patch)}
                onDelete={() => setToDelete(row)}
              />
            ))}
          </ul>
        )}
      </div>

      <Dialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {toDelete?.name}?</DialogTitle>
            <DialogDescription>
              This cannot be undone. To take it off the website for now, turn
              off Visible instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>
              Keep it
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={isPending}
            >
              {isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Names the columns once on wide screens. Phones show them on each product. */
function ColumnNames({ kind }: { kind: CatalogKind }) {
  return (
    <div
      className="ml-auto hidden gap-x-4 text-xs text-muted-foreground lg:flex"
      aria-hidden
    >
      <span className="w-28">Price</span>
      <span className="w-18">% off</span>
      <span className="w-14">In stock</span>
      <span className="w-14">Visible</span>
      {kind === "printers" && <span className="w-20">Recommended</span>}
      <span className="w-27" />
    </div>
  );
}

function BulkActions({
  disabled,
  onChange,
}: {
  disabled: boolean;
  onChange: (patch: ProductPatch) => void;
}) {
  const [discount, setDiscount] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-2">
      <form
        className="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onChange({ discount: Number(discount) });
        }}
      >
        <Input
          type="number"
          inputMode="numeric"
          min={0}
          max={90}
          required
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
          placeholder="% off"
          aria-label="Percent off for selected products"
          className="h-8 w-18"
        />
        <Button
          size="sm"
          type="submit"
          disabled={disabled}
          aria-label="Set discount"
        >
          Set
        </Button>
      </form>
      {(
        [
          ["Mark sold out", { sold_out: true }],
          ["Mark in stock", { sold_out: false }],
          ["Hide", { is_active: false }],
          ["Show", { is_active: true }],
        ] as [string, ProductPatch][]
      ).map(([label, patch]) => (
        <Button
          key={label}
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={() => onChange(patch)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

function ProductRow({
  kind,
  row,
  isSelected,
  onSelect,
  onChange,
  onDelete,
}: {
  kind: CatalogKind;
  row: CatalogRow;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: ProductPatch) => void;
  onDelete: () => void;
}) {
  return (
    <li
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 last:rounded-b-xl",
        isSelected && "bg-accent",
      )}
    >
      <Checkbox
        checked={isSelected}
        onCheckedChange={onSelect}
        aria-label={`Select ${row.name}`}
      />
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
        <Link
          href={`/admin/dashboard/${kind}/edit/${row.id}`}
          className="font-medium hover:underline"
        >
          {row.name}
        </Link>
        <p className="text-sm text-muted-foreground">
          {[row.brand, row.category].filter(Boolean).join(", ")}
        </p>
      </div>

      <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-3 pl-8 lg:w-auto lg:pl-0">
        <NumberCell
          key={`price-${row.price}`}
          label="Price"
          name={row.name}
          value={row.price}
          min={1}
          className="w-28"
          canBeEmpty={kind === "accessories"}
          onSave={(price) => onChange({ price })}
        />
        <NumberCell
          key={`discount-${row.discount}`}
          label="% off"
          name={row.name}
          value={row.discount ?? 0}
          min={0}
          max={90}
          className="w-18"
          onSave={(discount) => onChange({ discount: discount ?? 0 })}
        />
        <SwitchCell
          label="In stock"
          name={row.name}
          checked={!row.sold_out}
          onChange={(inStock) => onChange({ sold_out: !inStock })}
        />
        <SwitchCell
          label="Visible"
          name={row.name}
          checked={Boolean(row.is_active)}
          onChange={(is_active) => onChange({ is_active })}
        />
        {kind === "printers" && (
          <SwitchCell
            label="Recommended"
            className="lg:w-20"
            name={row.name}
            checked={Boolean(row.is_featured)}
            onChange={(is_featured) => onChange({ is_featured })}
          />
        )}
        <div className="ml-auto flex">
          <Button asChild variant="ghost" size="icon">
            <Link
              href={`/admin/dashboard/${kind}/edit/${row.id}`}
              aria-label={`Edit ${row.name}`}
            >
              <Pencil />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon">
            <Link
              href={`/admin/dashboard/${kind}/add?copy=${row.id}`}
              aria-label={`Copy ${row.name}`}
            >
              <Copy />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${row.name}`}
            className="hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 />
          </Button>
        </div>
      </div>
    </li>
  );
}

/** A number that saves when the admin leaves the field or presses Enter. */
function NumberCell({
  label,
  name,
  value,
  min,
  max,
  className,
  canBeEmpty = false,
  onSave,
}: {
  label: string;
  name: string;
  value: number | null;
  min: number;
  max?: number;
  className: string;
  /** Accessories without a price show "Ask for price". */
  canBeEmpty?: boolean;
  onSave: (value: number | null) => void;
}) {
  return (
    <label className="text-xs text-muted-foreground">
      <span className="mb-1 block lg:hidden">{label}</span>
      <Input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        defaultValue={value ?? ""}
        placeholder={canBeEmpty ? "Ask" : undefined}
        aria-label={`${label} for ${name}`}
        className={cn("h-9 text-foreground tabular-nums", className)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        onBlur={(event) => {
          const field = event.currentTarget;
          if (field.value === String(value ?? "")) return;
          if (field.value === "" && canBeEmpty && !field.validity.badInput) {
            onSave(null);
            return;
          }
          if (field.value === "" || !field.reportValidity()) {
            field.value = String(value ?? "");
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
  className = "lg:w-14",
  onChange,
}: {
  label: string;
  name: string;
  checked: boolean;
  className?: string;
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
