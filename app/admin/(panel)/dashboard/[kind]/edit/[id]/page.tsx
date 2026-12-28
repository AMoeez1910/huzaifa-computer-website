import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminRow, getPrintersToMatch } from "@/lib/admin-catalog";
import { CATALOG_KINDS } from "@/types/catalog";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  const { kind, id } = await params;
  const match = CATALOG_KINDS.find((k) => k === kind);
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
}
