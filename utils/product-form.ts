import type { CatalogRow, RichText } from "@/types/catalog";
import { getRowPhotos } from "@/utils/catalog";

const NODE = { version: 1, direction: null, format: "", indent: 0 };

const EMPTY_DESCRIPTION = JSON.stringify({
  root: {
    type: "root",
    ...NODE,
    children: [{ type: "paragraph", ...NODE, children: [] }],
  },
});

const toEditorJson = (value: RichText | undefined) => {
  try {
    const state = typeof value === "string" ? JSON.parse(value) : value;
    if (state?.root?.children?.length) return JSON.stringify(state);
  } catch {}
  return EMPTY_DESCRIPTION;
};

export const toProductFormValues = (row: CatalogRow | null) => ({
  name: row?.name ?? "",
  brand: row?.brand ?? "",
  technology: row?.category ?? "",
  price: row?.price?.toString() ?? "",
  discount: row?.discount?.toString() ?? "",
  photos: row ? getRowPhotos(row) : [],
  is_active: row?.is_active ?? true,
  sold_out: row?.sold_out ?? false,
  type: row?.type ?? "",
  function: row?.function ?? "",
  usage: row?.usage ?? [],
  is_featured: row?.is_featured ?? false,
  is_new: row?.is_new ?? false,
  description: toEditorJson(row?.description),
});

export type ProductFormValues = ReturnType<typeof toProductFormValues>;
