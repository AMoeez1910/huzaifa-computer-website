import { useMemo, useOptimistic, useState } from "react";
import { updateProduct } from "@/app/admin/actions";
import { PRODUCT_VIEWS, type ProductView } from "@/constants/admin";
import { useAdminAction } from "@/hooks/use-admin-action";
import type { ProductPatch } from "@/schemas/product";
import type { CatalogKind, CatalogRow } from "@/types/catalog";

interface RowChange {
  id: CatalogRow["id"];
  patch: ProductPatch;
}

export const useProductList = (kind: CatalogKind, rows: CatalogRow[]) => {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ProductView>("all");
  const { run } = useAdminAction();
  const [current, applyChange] = useOptimistic(
    rows,
    (state, { id, patch }: RowChange) =>
      state.map((row) => (row.id === id ? { ...row, ...patch } : row)),
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return current.filter(
      (row) =>
        PRODUCT_VIEWS[view].matches(row) &&
        [row.name, row.brand, row.category]
          .join(" ")
          .toLowerCase()
          .includes(term),
    );
  }, [current, search, view]);

  const views = Object.entries(PRODUCT_VIEWS).map(
    ([value, { label, matches }]) => ({
      value,
      label: `${label} (${current.filter(matches).length})`,
    }),
  );

  const change = (id: CatalogRow["id"], patch: ProductPatch) =>
    run(
      () => {
        applyChange({ id, patch });
        return updateProduct(kind, id, patch);
      },
      { successMessage: "Saved" },
    );

  return { search, setSearch, view, setView, views, visible, change };
};
