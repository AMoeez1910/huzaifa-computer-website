import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/product-grid";
import { BrandRow } from "@/components/homepage/brand-row";
import { BulkOrders } from "@/components/homepage/bulk-orders";
import { CategoryRow } from "@/components/homepage/category-row";
import { Hero } from "@/components/homepage/hero";
import { Ordering } from "@/components/homepage/ordering";
import { JsonLd } from "@/components/shared/json-ld";
import { Button } from "@/components/ui/button";
import { SHOWCASE_LIMIT } from "@/constants/homepage";
import { ROUTES } from "@/constants/routes";
import { getItems } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import { makeOffersRoute } from "@/utils/routes";
import { getPageMetadata } from "@/utils/seo";
import { getWebsiteJsonLd } from "@/utils/structured-data";

export const metadata: Metadata = getPageMetadata({
  title: "Printer shop in Hafeez Center, Lahore",
  description:
    "New and used HP, Epson and Samsung printers with prices in PKR. Delivery all over Pakistan. Order by phone or WhatsApp, or visit our shop in Hafeez Centre.",
  path: ROUTES.HOME,
});

const HomePage = async () => {
  const [printers, accessories, { store }] = await Promise.all([
    getItems("printers"),
    getItems("accessories"),
    getSettings(),
  ]);
  const available = printers.filter((printer) => !printer.soldOut);
  const offers = available.filter((printer) => printer.price?.original);
  const showcase = offers.length
    ? {
        title: "On offer now",
        items: offers,
        link: { label: "See all offers", href: makeOffersRoute("printers") },
      }
    : {
        title: "Recommended",
        items: available.filter((printer) => printer.isFeatured),
        link: { label: "See all printers", href: ROUTES.PRINTERS },
      };

  return (
    <>
      <JsonLd data={getWebsiteJsonLd()} />
      <CategoryRow printers={available} accessories={accessories} />
      <Hero store={store} />
      <BrandRow />

      <div className="page-container space-y-16 py-14 lg:space-y-20 lg:py-20">
        {showcase.items.length > 0 && (
          <section aria-labelledby="showcase-heading">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 id="showcase-heading" className="text-2xl sm:text-3xl">
                {showcase.title}
              </h2>
              <Button asChild variant="link" className="px-0">
                <Link href={showcase.link.href}>{showcase.link.label}</Link>
              </Button>
            </div>
            <ProductGrid items={showcase.items.slice(0, SHOWCASE_LIMIT)} />
          </section>
        )}

        <BulkOrders store={store} />
        <Ordering store={store} />
      </div>
    </>
  );
};

export default HomePage;
