"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveProduct } from "@/app/admin/actions";
import {
  Field,
  Section,
  SelectField,
  SwitchField,
} from "@/components/admin/field";
import { ImageUpload } from "@/components/admin/image-upload";
import { PriceTag } from "@/components/catalog/price-tag";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  ACCESSORY_CATEGORIES,
  BRANDS,
  PRINTER_CATEGORIES,
  PRINTER_FUNCTIONS,
  PRINTER_TYPES,
  PRINTER_USAGES,
  functionLabel,
} from "@/lib/catalog-options";
import { getPrice } from "@/lib/pricing";
import type { CatalogKind, CatalogRow, RichText } from "@/types/catalog";

const Editor = dynamic(
  () => import("@/components/ui/blocks/editor-00/editor").then((m) => m.Editor),
  { ssr: false },
);

const EMPTY_DESCRIPTION = JSON.stringify({
  root: {
    type: "root",
    version: 1,
    direction: null,
    format: "",
    indent: 0,
    children: [
      {
        type: "paragraph",
        version: 1,
        direction: null,
        format: "",
        indent: 0,
        children: [],
      },
    ],
  },
});

/** The saved description as editor JSON, or an empty one if it is unusable. */
function toEditorJson(value: RichText | undefined) {
  try {
    const state = typeof value === "string" ? JSON.parse(value) : value;
    if (state?.root?.children?.length) return JSON.stringify(state);
  } catch {
    // Falls through to an empty description.
  }
  return EMPTY_DESCRIPTION;
}

export function ProductForm({
  kind,
  row,
  copyOf = null,
}: {
  kind: CatalogKind;
  row: CatalogRow | null;
  /** Fills a new product with another one's details. */
  copyOf?: CatalogRow | null;
}) {
  const start = row ?? copyOf;
  const router = useRouter();
  const [isSaving, startSaving] = useTransition();
  const [description, setDescription] = useState(() =>
    toEditorJson(start?.description),
  );
  const [initialDescription] = useState(description);
  const [form, setForm] = useState({
    name: start?.name ?? "",
    brand: start?.brand ?? "",
    category: start?.category ?? "",
    price: start?.price?.toString() ?? "",
    discount: start?.discount?.toString() ?? "",
    main_image: start?.main_image ?? "",
    images: start?.images ?? [],
    is_active: start?.is_active ?? true,
    sold_out: start?.sold_out ?? false,
    type: start?.type ?? "",
    function: start?.function ?? "",
    usage: start?.usage ?? [],
    is_featured: start?.is_featured ?? false,
    is_new: start?.is_new ?? false,
  });
  const set = (change: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...change }));

  const isPrinter = kind === "printers";
  const noun = isPrinter ? "printer" : "accessory";
  const listUrl = `/admin/dashboard?tab=${kind}`;
  const price = form.price === "" ? null : Number(form.price);
  const discount = Number(form.discount);

  const salePrice = getPrice({ price, discount, brand: null }, kind, null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    startSaving(async () => {
      const result = await saveProduct(kind, row?.id ?? null, {
        ...form,
        price,
        discount,
        description,
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(row ? "Changes saved" : `Added ${form.name}`);
      router.push(listUrl);
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">{row ? row.name : `Add ${noun}`}</h1>
        <div className="flex flex-wrap gap-2">
          {row?.is_active && (
            <Button asChild variant="ghost" size="lg">
              <Link href={`/${kind}/${row.id}`} target="_blank">
                View on site
              </Link>
            </Button>
          )}
          <Button asChild type="button" variant="outline" size="lg">
            <Link href={listUrl}>Cancel</Link>
          </Button>
          <Button
            type="submit"
            size="lg"
            className="hidden lg:inline-flex"
            disabled={isSaving}
          >
            {isSaving ? "Saving…" : row ? "Save changes" : `Add ${noun}`}
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Section title="Details">
            <Field
              id="name"
              label="Name"
              hint={
                isPrinter
                  ? "Use the full model name, as people search for it."
                  : "For toner and ink, include the cartridge number. The website then shows which printers it fits."
              }
            >
              <Input
                id="name"
                required
                placeholder={
                  isPrinter ? "HP LaserJet Pro M404dn" : "HP 85A Black Toner (CE285A)"
                }
                value={form.name}
                onChange={(e) => set({ name: e.target.value })}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                id="brand"
                label="Brand"
                value={form.brand}
                onChange={(brand) => set({ brand })}
                options={BRANDS}
              />
              <SelectField
                id="category"
                label={isPrinter ? "Technology" : "Type"}
                value={form.category}
                onChange={(category) => set({ category })}
                options={isPrinter ? PRINTER_CATEGORIES : ACCESSORY_CATEGORIES}
              />
              {isPrinter && (
                <>
                  <SelectField
                    id="type"
                    label="Print color"
                    value={form.type}
                    onChange={(type) => set({ type })}
                    options={PRINTER_TYPES}
                  />
                  <SelectField
                    id="function"
                    label="Functions"
                    value={form.function}
                    onChange={(value) => set({ function: value })}
                    options={PRINTER_FUNCTIONS.map((value) => ({
                      value,
                      label: functionLabel(value)!,
                    }))}
                  />
                </>
              )}
            </div>
            {isPrinter && (
              <fieldset>
                <legend className="text-sm font-medium">Used for</legend>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                  {PRINTER_USAGES.map((usage) => (
                    <label key={usage} className="flex items-center gap-2">
                      <Checkbox
                        checked={form.usage.includes(usage)}
                        onCheckedChange={(checked) =>
                          set({
                            usage: PRINTER_USAGES.filter((u) =>
                              u === usage ? checked : form.usage.includes(u),
                            ),
                          })
                        }
                      />
                      {usage}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <div className="space-y-2">
              <p className="text-sm font-medium">Description</p>
              <Editor
                editorSerializedState={JSON.parse(initialDescription)}
                onSerializedChange={(state) =>
                  setDescription(JSON.stringify(state))
                }
              />
            </div>
          </Section>

          <Section title="Photos">
            <div className="space-y-2">
              <p className="text-sm font-medium">Main photo</p>
              <ImageUpload
                label="Main photo"
                images={form.main_image ? [form.main_image] : []}
                onChange={([main_image = ""]) => set({ main_image })}
                max={1}
              />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">More photos, up to 5</p>
              <ImageUpload
                label="Photo"
                images={form.images}
                onChange={(images) => set({ images })}
                max={5}
              />
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Price">
            <Field
              id="price"
              label="Price in PKR"
              hint={
                isPrinter
                  ? undefined
                  : "Leave empty and customers see “Ask for price”."
              }
            >
              <Input
                id="price"
                type="number"
                inputMode="numeric"
                min={1}
                required={isPrinter}
                value={form.price}
                onChange={(e) => set({ price: e.target.value })}
              />
            </Field>
            <Field id="discount" label="Percent off">
              <Input
                id="discount"
                type="number"
                inputMode="numeric"
                min={0}
                max={90}
                placeholder="0"
                value={form.discount}
                onChange={(e) => set({ discount: e.target.value })}
              />
            </Field>
            {salePrice?.original && (
              <div className="border-t pt-4">
                <p className="mb-1 text-sm text-muted-foreground">
                  Customers see
                </p>
                <PriceTag price={salePrice} />
              </div>
            )}
          </Section>

          <Section title="Status">
            <SwitchField
              id="is_active"
              label="Show on website"
              checked={form.is_active}
              onChange={(is_active) => set({ is_active })}
            />
            <SwitchField
              id="sold_out"
              label="Sold out"
              checked={form.sold_out}
              onChange={(sold_out) => set({ sold_out })}
            />
            {isPrinter && (
              <>
                <SwitchField
                  id="is_featured"
                  label="Show in Our recommendations"
                  checked={form.is_featured}
                  onChange={(is_featured) => set({ is_featured })}
                />
                <SwitchField
                  id="is_new"
                  label="Brand new"
                  hint="Off means customers see it as used."
                  checked={form.is_new}
                  onChange={(is_new) => set({ is_new })}
                />
              </>
            )}
          </Section>

          {row?.is_active && (
            <Section title="Shared link">
              {/* Already sized for sharing, and must show exactly what apps show. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/share/${kind}/${row.id}.png`}
                alt={`Picture shown when ${row.name} is shared`}
                className="aspect-1200/630 w-full rounded-lg border bg-muted"
              />
            </Section>
          )}
        </div>
      </div>

      {/* The form is long on a phone, so saving does not need a scroll back up. */}
      <Button
        type="submit"
        size="lg"
        className="mt-6 h-12 w-full lg:hidden"
        disabled={isSaving}
      >
        {isSaving ? "Saving…" : row ? "Save changes" : `Add ${noun}`}
      </Button>
    </form>
  );
}
