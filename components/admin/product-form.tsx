"use client";

import { useRef, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { saveProduct } from "@/app/admin/actions";
import { DeleteProduct } from "@/components/admin/delete-product";
import {
  ChoiceField,
  Field,
  Section,
  SelectField,
  SwitchField,
} from "@/components/admin/field";
import { ImageUpload } from "@/components/admin/image-upload";
import { runAction } from "@/components/admin/run-action";
import { PriceTag } from "@/components/catalog/price-tag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CARTRIDGE_CATEGORIES, cartridgeFits } from "@/lib/cartridges";
import {
  ACCESSORY_CATEGORIES,
  BRANDS,
  PRINTER_CATEGORIES,
  PRINTER_FUNCTIONS,
  PRINTER_TYPES,
  PRINTER_USAGES,
  functionLabel,
  readName,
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

const PRINTER = "Printer";
const MAX_PHOTOS = 6;

const ACCESSORY_CHOICES = ACCESSORY_CATEGORIES.map((value) => ({
  value,
  label: value.replace(" Cartridges", ""),
}));

const NAME_EXAMPLES: Record<string, string> = {
  [PRINTER]: "HP LaserJet Pro M404dn",
  "Toner Cartridges": "HP 85A Black Toner (CE285A)",
  "Ink Cartridges": "Epson 003 Black Ink",
  Paper: "A4 Paper 70gsm, 500 sheets",
};

function toFormValues(row: CatalogRow | null) {
  return {
    name: row?.name ?? "",
    brand: row?.brand ?? "",
    technology: row?.category ?? "",
    price: row?.price?.toString() ?? "",
    discount: row?.discount?.toString() ?? "",
    photos: [
      ...new Set([row?.main_image, ...(row?.images ?? [])].filter(Boolean)),
    ] as string[],
    is_active: row?.is_active ?? true,
    sold_out: row?.sold_out ?? false,
    type: row?.type ?? "",
    function: row?.function ?? "",
    usage: row?.usage ?? [],
    is_featured: row?.is_featured ?? false,
    is_new: row?.is_new ?? false,
  };
}

export function ProductForm({
  startKind,
  row,
  copyOf = null,
  printers,
}: {
  startKind: CatalogKind;
  row: CatalogRow | null;
  /** Fills a new product with another one's details. */
  copyOf?: CatalogRow | null;
  /** Checked against a cartridge's name to show which printers it fits. */
  printers: { name: string; description: string }[];
}) {
  const start = row ?? copyOf;
  const router = useRouter();
  const nameInput = useRef<HTMLInputElement>(null);
  const [isSaving, startSaving] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  /** "Printer", or the accessory's category. */
  const [product, setProduct] = useState(
    startKind === "printers"
      ? PRINTER
      : (start?.category ?? "Toner Cartridges"),
  );
  const [form, setForm] = useState(() => toFormValues(start));
  const [description, setDescription] = useState(() =>
    toEditorJson(start?.description),
  );
  // The editor only reads its text once, so a new one is mounted to clear it.
  const [editor, setEditor] = useState({ key: 0, text: description });
  const set = (change: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...change }));

  const isPrinter = product === PRINTER;
  const kind: CatalogKind = isPrinter ? "printers" : "accessories";
  const listUrl = `/admin/dashboard?tab=${kind}`;
  const price = form.price === "" ? null : Number(form.price);
  const discount = Number(form.discount);
  const salePrice = getPrice({ price, discount, brand: null }, kind, null);
  const fits = CARTRIDGE_CATEGORIES.includes(product)
    ? printers.filter((printer) => cartridgeFits(form.name, printer))
    : null;

  /** Follows the name, but never replaces what the admin chose. */
  function changeName(name: string) {
    const before = readName(form.name);
    const now = readName(name);
    const follow = (key: keyof typeof now) =>
      form[key] === before[key] ? now[key] : form[key];
    set({
      name,
      brand: follow("brand"),
      technology: follow("technology"),
      type: follow("type"),
    });
  }

  function startAnother() {
    setForm(toFormValues(null));
    setDescription(EMPTY_DESCRIPTION);
    setEditor(({ key }) => ({ key: key + 1, text: EMPTY_DESCRIPTION }));
    window.scrollTo({ top: 0 });
    nameInput.current?.focus({ preventScroll: true });
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = event.nativeEvent.submitter as HTMLButtonElement | null;
    const addAnother = button?.value === "another";
    startSaving(async () => {
      const { technology, photos, ...values } = form;
      const [main_image = "", ...images] = photos;
      const result = await runAction(
        saveProduct(kind, row?.id ?? null, {
          ...values,
          category: isPrinter ? technology : product,
          main_image,
          images,
          price,
          discount,
          description,
        }),
      );
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(row ? "Changes saved" : `Added ${form.name}`);
      if (addAnother) startAnother();
      else router.push(listUrl);
    });
  }

  /** Enter moves on from a field. Only the buttons save. */
  function ignoreEnter(event: React.KeyboardEvent) {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      event.preventDefault();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={ignoreEnter}
      className="mx-auto max-w-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h1 className="text-2xl">{row ? row.name : "Add product"}</h1>
        {row && (
          <div className="-mx-4 flex flex-wrap sm:mx-0">
            {row.is_active && (
              <Button asChild variant="ghost">
                <Link href={`/${kind}/${row.id}`} target="_blank">
                  View on site
                </Link>
              </Button>
            )}
            <Button asChild variant="ghost">
              <Link href={`/admin/dashboard/${kind}/add?copy=${row.id}`}>
                Copy
              </Link>
            </Button>
            <DeleteProduct kind={kind} row={row} listUrl={listUrl} />
          </div>
        )}
      </div>

      <div className="mt-6 space-y-6">
        <Section title="Details">
          {!(row && isPrinter) && (
            <ChoiceField
              label="Product"
              type="single"
              options={
                row ? ACCESSORY_CHOICES : [PRINTER, ...ACCESSORY_CHOICES]
              }
              value={product}
              onValueChange={(value: string) => value && setProduct(value)}
            />
          )}
          <Field
            id="name"
            label="Name"
            hint={
              fits?.length
                ? `Fits ${fits.map((printer) => printer.name).join(", ")}.`
                : fits
                  ? "Write the cartridge number without spaces, like 12A or Q2612A, and the website shows which printers it fits."
                  : undefined
            }
          >
            <Input
              id="name"
              ref={nameInput}
              required
              maxLength={120}
              autoComplete="off"
              placeholder={NAME_EXAMPLES[product]}
              value={form.name}
              onChange={(e) => changeName(e.target.value)}
            />
          </Field>
          <SelectField
            id="brand"
            label={isPrinter ? "Brand" : "Brand (optional)"}
            value={form.brand}
            onChange={(brand) => set({ brand })}
            options={BRANDS}
          />
          {isPrinter && (
            <>
              <ChoiceField
                label="Technology"
                type="single"
                options={PRINTER_CATEGORIES}
                value={form.technology}
                onValueChange={(technology: string) =>
                  technology && set({ technology })
                }
              />
              <ChoiceField
                label="Print color"
                type="single"
                options={PRINTER_TYPES}
                value={form.type}
                onValueChange={(type: string) => set({ type })}
              />
              <ChoiceField
                label="Functions"
                type="single"
                options={PRINTER_FUNCTIONS.map((value) => ({
                  value,
                  label: functionLabel(value)!,
                }))}
                value={form.function}
                onValueChange={(value: string) => set({ function: value })}
              />
              <ChoiceField
                label="Used for"
                type="multiple"
                options={PRINTER_USAGES}
                value={form.usage}
                onValueChange={(usage: string[]) => set({ usage })}
              />
              <ChoiceField
                label="Condition"
                type="single"
                options={["Used", "New"]}
                value={form.is_new ? "New" : "Used"}
                onValueChange={(condition: string) =>
                  condition && set({ is_new: condition === "New" })
                }
              />
            </>
          )}
          <Field
            id="price"
            label={isPrinter ? "Price in PKR" : "Price in PKR (optional)"}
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
        </Section>

        <Section title={isPrinter ? "Photos" : "Photos (optional)"}>
          <ImageUpload
            images={form.photos}
            onChange={(photos) => set({ photos })}
            max={MAX_PHOTOS}
            isUploading={isUploading}
            onUploadingChange={setIsUploading}
          />
        </Section>

        <Section
          title="Description (optional)"
          description={
            isPrinter
              ? "Mention the toner it takes, like HP 85A (CE285A), and the website links the two."
              : undefined
          }
        >
          <Editor
            key={editor.key}
            editorSerializedState={JSON.parse(editor.text)}
            onSerializedChange={(state) =>
              setDescription(JSON.stringify(state))
            }
          />
        </Section>

        <details
          className="group rounded-xl border bg-card"
          open={Boolean(
            start?.discount || start?.sold_out || row?.is_active === false,
          )}
        >
          <summary className="flex cursor-pointer items-center justify-between p-5 text-lg font-semibold sm:px-6 [&::-webkit-details-marker]:hidden">
            More options
            <ChevronDown
              className="size-5 transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="space-y-5 px-5 pb-5 sm:px-6 sm:pb-6">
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
      </div>

      {/* Always in reach, however long the form is. */}
      <div className="sticky bottom-0 z-10 mt-6 flex flex-wrap gap-2 border-t bg-background py-4">
        <Button type="submit" size="lg" disabled={isSaving || isUploading}>
          {isSaving ? "Saving…" : "Save"}
        </Button>
        {!row && (
          <Button
            type="submit"
            value="another"
            size="lg"
            variant="outline"
            disabled={isSaving || isUploading}
          >
            Save and add another
          </Button>
        )}
        <Button asChild variant="ghost" size="lg" className="max-sm:hidden">
          <Link href={listUrl}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
