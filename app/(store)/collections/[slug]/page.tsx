import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { getItems } from "@/lib/catalog";
import { COLLECTIONS, getCollection, isWorthIndexing } from "@/lib/collections";
import { stockSummary } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import { CATALOG_CRUMBS } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () =>
  COLLECTIONS.map(({ slug }) => ({ slug }));

const loadCollection = async (params: Props["params"]) => {
  const collection = getCollection((await params).slug);
  if (!collection) notFound();
  const items = (await getItems(collection.kind)).filter(collection.matches);
  const intro = `${collection.intro} ${stockSummary(items)}`.trim();
  return { collection, items, intro };
};

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { collection, items, intro } = await loadCollection(params);
  return pageMetadata({
    title: collection.searchTitle,
    description: intro,
    path: `/collections/${collection.slug}`,
    index: isWorthIndexing(items),
  });
};

const CollectionPage = async ({ params }: Props) => {
  const { collection, items, intro } = await loadCollection(params);

  return (
    <CatalogPage
      kind={collection.kind}
      title={collection.title}
      priceTitle={collection.searchTitle}
      intro={intro}
      crumbs={[
        CATALOG_CRUMBS[collection.kind],
        { label: collection.label, href: `/collections/${collection.slug}` },
      ]}
      items={items}
    />
  );
};

export default CollectionPage;
