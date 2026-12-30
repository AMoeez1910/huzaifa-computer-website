import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminRow, getPrintersToMatch } from "@/lib/admin-catalog";
import { CATALOG_KINDS } from "@/types/catalog";

interface AddProductPageProps {
  params: Promise<{ kind: string }>;
  searchParams: Promise<{ copy?: string }>;
}

const AddProductPage = async ({
  params,
  searchParams,
}: AddProductPageProps) => {
  const { kind } = await params;
  const match = CATALOG_KINDS.find((k) => k === kind);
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
