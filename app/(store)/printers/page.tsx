import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { CATALOG_LINKS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { getItems } from "@/services/catalog";
import { parseFilters, type SearchParams } from "@/utils/catalog-filters";
import { getPageMetadata } from "@/utils/seo";

const PRICE_TITLE = "Printer prices in Pakistan";

export const metadata: Metadata = getPageMetadata({
  title: PRICE_TITLE,
  description:
    "Compare prices for new and used HP, Epson and other printers in PKR. Laser, inkjet and all-in-one models in stock. Delivery all over Pakistan.",
  path: ROUTES.PRINTERS,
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
    crumbs={[CATALOG_LINKS.printers]}
    items={await getItems("printers")}
    initialFilters={parseFilters("printers", await searchParams)}
  />
);

export default PrintersPage;
