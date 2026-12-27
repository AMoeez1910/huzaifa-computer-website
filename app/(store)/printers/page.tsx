import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { getItems } from "@/lib/catalog";
import { parseFilters, type SearchParams } from "@/lib/catalog-filters";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Printer prices in Pakistan",
  description:
    "Compare prices for new and used HP, Epson and other printers in PKR. Laser, inkjet and all-in-one models in stock at Hafeez Centre, Lahore.",
  path: "/printers",
});

export default async function PrintersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <CatalogPage
      kind="printers"
      title="Printers"
      intro="New and used printers in stock at our shop in Hafeez Centre, Lahore, with prices in PKR."
      crumbs={[{ label: "Printers", href: "/printers" }]}
      items={await getItems("printers")}
      initialFilters={parseFilters("printers", await searchParams)}
    />
  );
}
