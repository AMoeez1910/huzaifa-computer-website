import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/product-card";
import { BrandRow } from "@/components/homepage/brand-row";
import { BulkOrders } from "@/components/homepage/bulk-orders";
import { CategoryRow } from "@/components/homepage/category-row";
import { Hero } from "@/components/homepage/hero";
import { Ordering } from "@/components/homepage/ordering";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { getItems } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { websiteJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Printer shop in Hafeez Center, Lahore",
  description:
    "New and used HP, Epson and Samsung printers with prices in PKR. Delivery all over Pakistan. Order by phone or WhatsApp, or visit our shop in Hafeez Centre.",
  path: "/",
});

const SHOWCASE_LIMIT = 8;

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
        href: "/printers?offers=true",
        link: "See all offers",
      }
    : {
        title: "Recommended",
        items: available.filter((printer) => printer.isFeatured),
        href: "/printers",
        link: "See all printers",
      };

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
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
                <Link href={showcase.href}>{showcase.link}</Link>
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
