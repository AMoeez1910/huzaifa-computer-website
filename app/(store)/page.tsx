import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/product-card";
import { BrandRow } from "@/components/homepage/brand-row";
import { Hero } from "@/components/homepage/hero";
import { Ordering } from "@/components/homepage/ordering";
import { ShopByType } from "@/components/homepage/shop-by-type";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { getItems } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { getLiveCampaign, getSettings } from "@/lib/settings";
import { websiteJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Printer shop in Hafeez Center, Lahore",
  description:
    "New and used HP, Epson and Samsung printers with prices in PKR, and printer repairs. Visit us in Hafeez Centre, Lahore, or order by phone and WhatsApp.",
  path: "/",
});

const FEATURED_LIMIT = 8;

export default async function HomePage() {
  const [printers, campaign, { store }] = await Promise.all([
    getItems("printers"),
    getLiveCampaign(),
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
        title: "Featured printers",
        items: available.filter((printer) => printer.isFeatured),
        href: "/printers",
        link: "See all printers",
      };

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <Hero
        store={store}
        campaign={campaign}
        printerCount={available.length}
      />
      <BrandRow />

      <div className="page-container space-y-16 py-14 lg:space-y-20 lg:py-20">
        <section aria-labelledby="types-heading">
          <h2 id="types-heading" className="mb-6 text-2xl sm:text-3xl">
            What are you looking for?
          </h2>
          <ShopByType printers={available} />
        </section>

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
            <ProductGrid items={showcase.items.slice(0, FEATURED_LIMIT)} />
          </section>
        )}

        <Ordering store={store} />
      </div>
    </>
  );
}
