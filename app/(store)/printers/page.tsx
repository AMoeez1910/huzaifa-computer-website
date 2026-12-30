import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { getItems } from "@/lib/catalog";
import { parseFilters, type SearchParams } from "@/lib/catalog-filters";
import { pageMetadata } from "@/lib/seo";
import { CATALOG_CRUMBS } from "@/lib/structured-data";

const PRICE_TITLE = "Printer prices in Pakistan";

export const metadata: Metadata = pageMetadata({
  title: PRICE_TITLE,
  description:
    "Compare prices for new and used HP, Epson and other printers in PKR. Laser, inkjet and all-in-one models in stock. Delivery all over Pakistan.",
  path: "/printers",
});

interface PrintersPageProps {
  searchParams: Promise<SearchParams>;
}

const PrintersPage = async ({ searchParams }: PrintersPageProps) => (
  <CatalogPage
    kind="printers"
    title="Printers"
    priceTitle={PRICE_TITLE}
    intro="New and used printers in stock, with prices in PKR. We deliver all over Pakistan."
    crumbs={[CATALOG_CRUMBS.printers]}
    items={await getItems("printers")}
    initialFilters={parseFilters("printers", await searchParams)}
  />
);

export default PrintersPage;
