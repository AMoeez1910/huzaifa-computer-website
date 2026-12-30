import { ProductTable } from "@/components/admin/product-table";
import { getAdminRows } from "@/lib/admin-catalog";
import type { CatalogKind } from "@/types/catalog";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const kind: CatalogKind = tab === "accessories" ? "accessories" : "printers";
  return (
    <ProductTable key={kind} kind={kind} rows={await getAdminRows(kind)} />
  );
}
