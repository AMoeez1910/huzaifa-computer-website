import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { saveProduct } from "@/app/admin/actions";
import { MAX_PHOTOS, PRINTER } from "@/constants/admin";
import { useAdminAction } from "@/hooks/use-admin-action";
import { usePhotoUpload } from "@/hooks/use-photo-upload";
import type { CatalogKind, CatalogRow } from "@/types/catalog";
import { readProductName } from "@/utils/catalog";
import { getPrice } from "@/utils/pricing";
import {
  toProductFormValues,
  type ProductFormValues,
} from "@/utils/product-form";
import { makeAdminProductsRoute } from "@/utils/routes";

interface UseProductFormParams {
  startKind: CatalogKind;
  row: CatalogRow | null;
  copyOf: CatalogRow | null;
}

export const useProductForm = ({
  startKind,
  row,
  copyOf,
}: UseProductFormParams) => {
  const start = row ?? copyOf;
  const router = useRouter();
  const nameInput = useRef<HTMLInputElement>(null);
  const { isRunning, run } = useAdminAction();
  const [product, setProduct] = useState(
    startKind === "printers"
      ? PRINTER
      : (start?.category ?? "Toner Cartridges"),
  );
  const [form, setForm] = useState(() => toProductFormValues(start));
  const [editorKey, setEditorKey] = useState(0);
  const set = (change: Partial<ProductFormValues>) =>
    setForm((current) => ({ ...current, ...change }));

  const { isUploading, upload } = usePhotoUpload({
    photos: form.photos,
    onChange: (photos) => set({ photos }),
    max: MAX_PHOTOS,
  });

  const isPrinter = product === PRINTER;
  const kind: CatalogKind = isPrinter ? "printers" : "accessories";
  const listRoute = makeAdminProductsRoute(kind);
  const price = form.price === "" ? null : Number(form.price);
  const discount = Number(form.discount);

  const setName = (name: string) => {
    const before = readProductName(form.name);
    const now = readProductName(name);
    const follow = (key: keyof typeof now) =>
      form[key] === before[key] ? now[key] : form[key];
    set({
      name,
      brand: follow("brand"),
      technology: follow("technology"),
      type: follow("type"),
    });
  };

  const startAnother = () => {
    setForm(toProductFormValues(null));
    setEditorKey((key) => key + 1);
    window.scrollTo({ top: 0 });
    nameInput.current?.focus({ preventScroll: true });
  };

  const save = ({ shouldAddAnother }: { shouldAddAnother: boolean }) => {
    const { technology, photos, ...values } = form;
    const [main_image = "", ...images] = photos;
    run(
      () =>
        saveProduct(kind, row?.id ?? null, {
          ...values,
          category: isPrinter ? technology : product,
          main_image,
          images,
          price,
          discount,
        }),
      {
        successMessage: row ? "Changes saved" : `Added ${form.name}`,
        onSuccess: shouldAddAnother
          ? startAnother
          : () => router.push(listRoute),
      },
    );
  };

  return {
    form,
    set,
    setName,
    product,
    setProduct,
    isPrinter,
    listRoute,
    salePrice: getPrice({ price, discount, brand: null }, kind, null),
    nameInput,
    editorKey,
    isBusy: isRunning || isUploading,
    isSaving: isRunning,
    isUploading,
    upload,
    save,
  };
};
