import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { getItems } from "@/lib/catalog";
import { parseFilters, type SearchParams } from "@/lib/catalog-filters";
import { pageMetadata } from "@/lib/seo";
import { CATALOG_CRUMBS } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Printer accessories, toner, ink and paper",
  description:
    "Toner, ink and paper for your printer. Send us the printer model and we will find the right one. Delivery all over Pakistan.",
  path: "/accessories",
});

interface AccessoriesPageProps {
  searchParams: Promise<SearchParams>;
}

const AccessoriesPage = async ({ searchParams }: AccessoriesPageProps) => (
  <CatalogPage
    kind="accessories"
    title="Printer accessories"
    priceTitle="Toner, ink and paper prices in Pakistan"
    intro="Supplies for your printer. If you do not see what you need, send us your printer model and we will check."
    crumbs={[CATALOG_CRUMBS.accessories]}
    items={await getItems("accessories")}
    initialFilters={parseFilters("accessories", await searchParams)}
  />
);

export default AccessoriesPage;
