import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { ProductPatch } from "@/schemas/product";
import type { CatalogKind, CatalogRow } from "@/types/catalog";
import { cn } from "@/utils/cn";
import { makeAdminEditRoute } from "@/utils/routes";

interface ProductRowProps {
  kind: CatalogKind;
  row: CatalogRow;
  onChange: (patch: ProductPatch) => void;
}

export const ProductRow = ({ kind, row, onChange }: ProductRowProps) => {
  const editRoute = makeAdminEditRoute(kind, row.id);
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
        <Link href={editRoute} className="font-medium hover:underline">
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
          <Link href={editRoute} aria-label={`Edit ${row.name}`}>
            Edit
          </Link>
        </Button>
      </div>
    </li>
  );
};

interface PriceCellProps {
  name: string;
  price: CatalogRow["price"];
  canBeEmpty: boolean;
  onSave: (price: number | null) => void;
}

const PriceCell = ({ name, price, canBeEmpty, onSave }: PriceCellProps) => (
  <label className="text-xs text-muted-foreground">
    <span className="mb-1 block lg:hidden">Price</span>
    <Input
      type="number"
      inputMode="numeric"
      min={1}
      defaultValue={price ?? ""}
      placeholder={canBeEmpty ? "Ask" : undefined}
      aria-label={`Price for ${name}`}
      className="h-9 w-24 text-foreground tabular-nums lg:w-28"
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

interface SwitchCellProps {
  label: string;
  name: string;
  checked: boolean;
  className: string;
  onChange: (checked: boolean) => void;
}

const SwitchCell = ({
  label,
  name,
  checked,
  className,
  onChange,
}: SwitchCellProps) => (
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
