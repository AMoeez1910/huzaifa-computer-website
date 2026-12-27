import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { getItems } from "@/lib/catalog";
import { COLLECTIONS, getCollection } from "@/lib/collections";
import { formatPrice } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTIONS.map(({ slug }) => ({ slug }));
}

async function loadCollection(params: Props["params"]) {
  const collection = getCollection((await params).slug);
  if (!collection) notFound();
  const items = (await getItems(collection.kind)).filter(collection.matches);
  return { collection, items };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection, items } = await loadCollection(params);
  const prices = items.flatMap((item) => item.price?.amount ?? []);
  const from = prices.length
    ? ` Prices from ${formatPrice(Math.min(...prices))}.`
    : "";

  return pageMetadata({
    title: collection.title,
    description: `${collection.intro}${from}`,
    path: `/collections/${collection.slug}`,
    // An empty page has nothing to offer someone arriving from a search.
    index: items.length > 0,
  });
}

export default async function CollectionPage({ params }: Props) {
  const { collection, items } = await loadCollection(params);
  const parent =
    collection.kind === "printers"
      ? { label: "Printers", href: "/printers" }
      : { label: "Accessories", href: "/accessories" };

  return (
    <CatalogPage
      kind={collection.kind}
      title={collection.title}
      intro={collection.intro}
      crumbs={[
        parent,
        { label: collection.label, href: `/collections/${collection.slug}` },
      ]}
      items={items}
    />
  );
}
