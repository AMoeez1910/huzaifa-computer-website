import Link from "next/link";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { PriceFacts } from "@/components/catalog/price-facts";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { JsonLd } from "@/components/shared/json-ld";
import { getItems } from "@/services/catalog";
import type { CatalogItem, CatalogKind, Filters } from "@/types/catalog";
import type { PageLink } from "@/types/navigation";
import { getStockedCollections } from "@/utils/collections";
import { makeCollectionRoute } from "@/utils/routes";
import { getItemListJsonLd } from "@/utils/structured-data";

interface CatalogPageProps {
  kind: CatalogKind;
  title: string;
  priceTitle: string;
  intro: string;
  crumbs: PageLink[];
  items: CatalogItem[];
  initialFilters?: Filters;
}

export const CatalogPage = async ({
  kind,
  title,
  priceTitle,
  intro,
  crumbs,
  items,
  initialFilters,
}: CatalogPageProps) => {
  const currentHref = crumbs.at(-1)?.href;
  const otherCollections = getStockedCollections(await getItems(kind))
    .map(({ slug, title }) => ({
      label: title,
      href: makeCollectionRoute(slug),
    }))
    .filter(({ href }) => href !== currentHref);

  return (
    <div className="page-container pt-5 pb-16">
      {items.length > 0 && <JsonLd data={getItemListJsonLd(items)} />}
      <Breadcrumbs crumbs={crumbs} />
      <h1 className="mt-4 text-3xl sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{intro}</p>
      <div className="mt-8">
        <CatalogBrowser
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
            {otherCollections.map(({ href, label }) => (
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
};
