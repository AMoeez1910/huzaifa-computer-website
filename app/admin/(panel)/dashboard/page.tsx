import { ProductTable } from "@/components/admin/product-table";
import { getAdminRows } from "@/lib/admin-catalog";
import type { CatalogKind } from "@/types/catalog";

interface ProductsPageProps {
  searchParams: Promise<{ tab?: string }>;
}

const ProductsPage = async ({ searchParams }: ProductsPageProps) => {
  const { tab } = await searchParams;
  const kind: CatalogKind = tab === "accessories" ? "accessories" : "printers";
  return (
    <ProductTable key={kind} kind={kind} rows={await getAdminRows(kind)} />
  );
};

export default ProductsPage;
