import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminRow } from "@/lib/admin-catalog";
import { CATALOG_KINDS } from "@/types/catalog";

export default async function AddProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string }>;
  searchParams: Promise<{ copy?: string }>;
}) {
  const { kind } = await params;
  const match = CATALOG_KINDS.find((k) => k === kind);
  if (!match) notFound();
  const { copy } = await searchParams;
  return (
    <ProductForm
      kind={match}
      row={null}
      copyOf={copy ? await getAdminRow(match, copy) : null}
    />
  );
}
