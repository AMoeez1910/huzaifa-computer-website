import { ProductTable } from "@/components/admin/product-table";
import { getAdminRows } from "@/services/admin-catalog";
import { toCatalogKind } from "@/utils/catalog";

interface ProductsPageProps {
  searchParams: Promise<{ tab?: string }>;
}

const ProductsPage = async ({ searchParams }: ProductsPageProps) => {
  const { tab } = await searchParams;
  const kind = toCatalogKind(tab) ?? "printers";
  return (
    <ProductTable key={kind} kind={kind} rows={await getAdminRows(kind)} />
  );
};

export default ProductsPage;
