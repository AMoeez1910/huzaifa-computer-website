import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { getItems } from "@/lib/catalog";
import { COLLECTIONS, getCollection, isWorthIndexing } from "@/lib/collections";
import { stockSummary } from "@/lib/pricing";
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
  const intro = `${collection.intro} ${stockSummary(items)}`.trim();
  return { collection, items, intro };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection, items, intro } = await loadCollection(params);
  return pageMetadata({
    title: collection.searchTitle,
    description: intro,
    path: `/collections/${collection.slug}`,
    index: isWorthIndexing(items),
  });
}

export default async function CollectionPage({ params }: Props) {
  const { collection, items, intro } = await loadCollection(params);
  const parent =
    collection.kind === "printers"
      ? { label: "Printers", href: "/printers" }
      : { label: "Accessories", href: "/accessories" };

  return (
    <CatalogPage
      kind={collection.kind}
      title={collection.title}
      priceTitle={collection.searchTitle}
      intro={intro}
      crumbs={[
        parent,
        { label: collection.label, href: `/collections/${collection.slug}` },
      ]}
      items={items}
    />
  );
}
