"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { DeleteProduct } from "@/components/admin/delete-product";
import {
  ChoiceField,
  Section,
  SelectField,
  TextField,
} from "@/components/admin/fields";
import { MoreOptions } from "@/components/admin/more-options";
import { PhotoField } from "@/components/admin/photo-field";
import { PrinterFields } from "@/components/admin/printer-fields";
import { Button } from "@/components/ui/button";
import {
  ACCESSORY_CHOICES,
  MAX_NAME_LENGTH,
  MAX_PHOTOS,
  NAME_EXAMPLES,
  PRINTER,
} from "@/constants/admin";
import { BRANDS, CARTRIDGE_CATEGORIES } from "@/constants/catalog";
import { useProductForm } from "@/hooks/use-product-form";
import type { CatalogKind, CatalogRow, PrinterToMatch } from "@/types/catalog";
import { checkIsCartridgeForPrinter } from "@/utils/cartridges";
import { makeAdminCopyRoute, makeProductRoute } from "@/utils/routes";

const DescriptionEditor = dynamic(
  () =>
    import("@/components/admin/description-editor").then(
      (module) => module.DescriptionEditor,
    ),
  { ssr: false },
);

const getCartridgeHint = (
  name: string,
  product: string,
  printers: PrinterToMatch[],
) => {
  if (!CARTRIDGE_CATEGORIES.includes(product)) return undefined;
  const fits = printers.filter((printer) =>
    checkIsCartridgeForPrinter(name, printer),
  );
  return fits.length > 0
    ? `Fits ${fits.map((printer) => printer.name).join(", ")}.`
    : "Write the cartridge number without spaces, like 12A or Q2612A, and the website shows which printers it fits.";
};

const ignoreEnter = (event: React.KeyboardEvent) => {
  if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
    event.preventDefault();
  }
};

interface ProductActionsProps {
  kind: CatalogKind;
  row: CatalogRow;
}

const ProductActions = ({ kind, row }: ProductActionsProps) => (
  <div className="-mx-4 flex flex-wrap sm:mx-0">
    {row.is_active && (
      <Button asChild variant="ghost">
        <Link href={makeProductRoute(kind, row.id)} target="_blank">
          View on site
        </Link>
      </Button>
    )}
    <Button asChild variant="ghost">
      <Link href={makeAdminCopyRoute(kind, row.id)}>Copy</Link>
    </Button>
    <DeleteProduct kind={kind} row={row} />
  </div>
);

interface ProductFormProps {
  startKind: CatalogKind;
  row: CatalogRow | null;
  copyOf?: CatalogRow | null;
  printers: PrinterToMatch[];
}

export const ProductForm = ({
  startKind,
  row,
  copyOf = null,
  printers,
}: ProductFormProps) => {
  const {
    form,
    set,
    setName,
    product,
    setProduct,
    isPrinter,
    listRoute,
    salePrice,
    nameInput,
    editorKey,
    isBusy,
    isSaving,
    isUploading,
    upload,
    save,
  } = useProductForm({ startKind, row, copyOf });

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const button = event.nativeEvent.submitter as HTMLButtonElement | null;
    save({ shouldAddAnother: button?.value === "another" });
  };

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={ignoreEnter}
      className="mx-auto max-w-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h1 className="text-2xl">{row ? row.name : "Add product"}</h1>
        {row && <ProductActions kind={startKind} row={row} />}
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
          <TextField
            id="name"
            label="Name"
            hint={getCartridgeHint(form.name, product, printers)}
            ref={nameInput}
            required
            maxLength={MAX_NAME_LENGTH}
            autoComplete="off"
            placeholder={NAME_EXAMPLES[product]}
            value={form.name}
            onChange={setName}
          />
          <SelectField
            id="brand"
            label={isPrinter ? "Brand" : "Brand (optional)"}
            value={form.brand}
            onChange={(brand) => set({ brand })}
            options={BRANDS}
          />
          {isPrinter && <PrinterFields form={form} set={set} />}
          <TextField
            id="price"
            label={isPrinter ? "Price in PKR" : "Price in PKR (optional)"}
            hint={
              isPrinter
                ? undefined
                : "Leave empty and customers see “Ask for price”."
            }
            type="number"
            inputMode="numeric"
            min={1}
            required={isPrinter}
            value={form.price}
            onChange={(price) => set({ price })}
          />
        </Section>

        <Section title={isPrinter ? "Photos" : "Photos (optional)"}>
          <PhotoField
            photos={form.photos}
            onChange={(photos) => set({ photos })}
            max={MAX_PHOTOS}
            isUploading={isUploading}
            onUpload={upload}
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
          <DescriptionEditor
            key={editorKey}
            initialJson={form.description}
            onChange={(description) => set({ description })}
          />
        </Section>

        <MoreOptions
          form={form}
          set={set}
          isPrinter={isPrinter}
          isOpenAtStart={Boolean(
            row?.is_active === false ||
            (row ?? copyOf)?.discount ||
            (row ?? copyOf)?.sold_out,
          )}
          salePrice={salePrice}
        />
      </div>

      <div className="sticky bottom-0 z-10 mt-6 flex flex-wrap gap-2 border-t bg-background py-4">
        <Button type="submit" size="lg" disabled={isBusy}>
          {isSaving ? "Saving…" : "Save"}
        </Button>
        {!row && (
          <Button
            type="submit"
            value="another"
            size="lg"
            variant="outline"
            disabled={isBusy}
          >
            Save and add another
          </Button>
        )}
        <Button asChild variant="ghost" size="lg" className="max-sm:hidden">
          <Link href={listRoute}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
};
