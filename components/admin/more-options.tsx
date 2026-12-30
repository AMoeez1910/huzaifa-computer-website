import { ChevronDown } from "lucide-react";
import { SwitchField, TextField } from "@/components/admin/fields";
import { PriceTag } from "@/components/catalog/price-tag";
import { MAX_DISCOUNT } from "@/constants/admin";
import type { Price } from "@/types/catalog";
import type { ProductFormValues } from "@/utils/product-form";

interface MoreOptionsProps {
  form: ProductFormValues;
  set: (change: Partial<ProductFormValues>) => void;
  isPrinter: boolean;
  isOpenAtStart: boolean;
  salePrice: Price | null;
}

export const MoreOptions = ({
  form,
  set,
  isPrinter,
  isOpenAtStart,
  salePrice,
}: MoreOptionsProps) => (
  <details className="group rounded-xl border bg-card" open={isOpenAtStart}>
    <summary className="flex cursor-pointer items-center justify-between p-5 text-lg font-semibold sm:px-6 [&::-webkit-details-marker]:hidden">
      More options
      <ChevronDown
        className="size-5 transition-transform group-open:rotate-180"
        aria-hidden
      />
    </summary>
    <div className="space-y-5 px-5 pb-5 sm:px-6 sm:pb-6">
      <TextField
        id="discount"
        label="Percent off"
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX_DISCOUNT}
        placeholder="0"
        value={form.discount}
        onChange={(discount) => set({ discount })}
      />
      {salePrice?.original && <PriceTag price={salePrice} />}
      {isPrinter && (
        <SwitchField
          id="is_featured"
          label="Show in Recommended"
          checked={form.is_featured}
          onChange={(is_featured) => set({ is_featured })}
        />
      )}
      <SwitchField
        id="in_stock"
        label="In stock"
        checked={!form.sold_out}
        onChange={(inStock) => set({ sold_out: !inStock })}
      />
      <SwitchField
        id="is_active"
        label="On website"
        checked={form.is_active}
        onChange={(is_active) => set({ is_active })}
      />
    </div>
  </details>
);
