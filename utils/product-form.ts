import type { CatalogRow } from "@/types/catalog";

const NODE = { version: 1, direction: null, format: "", indent: 0 };

const EMPTY_DESCRIPTION = JSON.stringify({
  root: {
    type: "root",
    ...NODE,
    children: [{ type: "paragraph", ...NODE, children: [] }],
  },
});

const toEditorJson = (value = "") => {
  try {
    if (JSON.parse(value).root.children.length > 0) return value;
  } catch {}
  return EMPTY_DESCRIPTION;
};

export const toProductFormValues = (row: CatalogRow | null) => ({
  name: row?.name ?? "",
  brand: row?.brand ?? "",
  technology: row?.category ?? "",
  price: row?.price?.toString() ?? "",
  discount: row?.discount ? String(row.discount) : "",
  photos: row?.photos ?? [],
  isActive: row?.isActive ?? true,
  soldOut: row?.soldOut ?? false,
  type: row?.type ?? "",
  function: row?.function ?? "",
  usage: row?.usage ?? [],
  isFeatured: row?.isFeatured ?? false,
  isNew: row?.isNew ?? false,
  description: toEditorJson(row?.description),
});

export type ProductFormValues = ReturnType<typeof toProductFormValues>;
