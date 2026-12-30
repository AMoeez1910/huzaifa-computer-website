import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminRow, getPrintersToMatch } from "@/services/admin-catalog";
import { toCatalogKind } from "@/utils/catalog";

interface AddProductPageProps {
  params: Promise<{ kind: string }>;
  searchParams: Promise<{ copy?: string }>;
}

const AddProductPage = async ({
  params,
  searchParams,
}: AddProductPageProps) => {
  const { kind } = await params;
  const match = toCatalogKind(kind);
  if (!match) notFound();
  const { copy } = await searchParams;
  const [copyOf, printers] = await Promise.all([
    copy ? getAdminRow(match, copy) : null,
    getPrintersToMatch(),
  ]);
  return (
    <ProductForm
      startKind={match}
      row={null}
      copyOf={copyOf}
      printers={printers}
    />
  );
};

export default AddProductPage;
