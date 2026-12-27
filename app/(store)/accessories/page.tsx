import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { getItems } from "@/lib/catalog";
import { parseFilters, type SearchParams } from "@/lib/catalog-filters";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Printer accessories, toner, ink and paper",
  description:
    "Printer accessories and paper in Lahore, with prices in PKR. Visit Huzaifa Computer in Hafeez Centre or order by phone and WhatsApp.",
  path: "/accessories",
});

export default async function AccessoriesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <CatalogPage
      kind="accessories"
      title="Printer accessories"
      intro="Supplies for your printer. If you do not see what you need, send us your printer model and we will check."
      crumbs={[{ label: "Accessories", href: "/accessories" }]}
      items={await getItems("accessories")}
      initialFilters={parseFilters("accessories", await searchParams)}
    />
  );
}
