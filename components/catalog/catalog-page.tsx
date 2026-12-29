import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { PriceFacts } from "@/components/catalog/price-facts";
import { JsonLd } from "@/components/json-ld";
import { getItems } from "@/lib/catalog";
import type { Filters } from "@/lib/catalog-filters";
import { getStockedCollections } from "@/lib/collections";
import { itemListJsonLd, type Crumb } from "@/lib/structured-data";
import type { CatalogItem, CatalogKind } from "@/types/catalog";

/** Shared layout for the full catalogue and for collection pages. */
export async function CatalogPage({
  kind,
  title,
  priceTitle,
  intro,
  crumbs,
  items,
  initialFilters,
}: {
  kind: CatalogKind;
  title: string;
  /** Heading of the price summary, worded the way people search. */
  priceTitle: string;
  intro: string;
  crumbs: Crumb[];
  items: CatalogItem[];
  initialFilters?: Filters;
}) {
  const currentHref = crumbs.at(-1)?.href;
  const otherCollections = getStockedCollections(await getItems(kind))
    .map(({ slug, title }) => ({ href: `/collections/${slug}`, title }))
    .filter(({ href }) => href !== currentHref);

  return (
    <div className="page-container pt-5 pb-16">
      {items.length > 0 && <JsonLd data={itemListJsonLd(items)} />}
      <Breadcrumbs crumbs={crumbs} />
      <h1 className="mt-4 text-3xl sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{intro}</p>
      <div className="mt-8">
        <CatalogBrowser
          // Following a link to different filters starts from those filters.
          key={JSON.stringify(initialFilters)}
          kind={kind}
          items={items}
          initialFilters={initialFilters}
        />
      </div>

      <PriceFacts title={priceTitle} items={items} />

      {otherCollections.length > 0 && (
        <nav className="mt-16 border-t pt-8" aria-labelledby="browse-heading">
          <h2 id="browse-heading" className="text-xl">
            Browse by type
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {otherCollections.map(({ href, title: label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-block rounded-full border bg-card px-4 py-2 text-sm font-medium hover:bg-accent"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
