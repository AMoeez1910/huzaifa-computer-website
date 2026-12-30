import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminRow, getPrintersToMatch } from "@/services/admin-catalog";
import { toCatalogKind } from "@/utils/catalog";

interface EditProductPageProps {
  params: Promise<{ kind: string; id: string }>;
}

const EditProductPage = async ({ params }: EditProductPageProps) => {
  const { kind, id } = await params;
  const match = toCatalogKind(kind);
  const row = match && (await getAdminRow(match, id));
  if (!match || !row) notFound();
  return (
    <ProductForm
      key={row.id}
      startKind={match}
      row={row}
      printers={match === "accessories" ? await getPrintersToMatch() : []}
    />
  );
};

export default EditProductPage;
