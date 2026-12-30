import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { COLLECTIONS } from "@/constants/collections";
import { CATALOG_LINKS } from "@/constants/navigation";
import { getItems } from "@/services/catalog";
import {
  checkIsWorthIndexing,
  getCollection,
  getCollectionLink,
} from "@/utils/collections";
import { getStockSummary } from "@/utils/pricing";
import { makeCollectionRoute } from "@/utils/routes";
import { getPageMetadata } from "@/utils/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () =>
  COLLECTIONS.map(({ slug }) => ({ slug }));

const loadCollection = async (params: PageProps["params"]) => {
  const collection = getCollection((await params).slug);
  if (!collection) notFound();
  const items = (await getItems(collection.kind)).filter(collection.matches);
  const intro = `${collection.intro} ${getStockSummary(items)}`.trim();
  return { collection, items, intro };
};

export const generateMetadata = async ({
  params,
}: PageProps): Promise<Metadata> => {
  const { collection, items, intro } = await loadCollection(params);
  return getPageMetadata({
    title: collection.searchTitle,
    description: intro,
    path: makeCollectionRoute(collection.slug),
    index: checkIsWorthIndexing(items),
  });
};

const CollectionPage = async ({ params }: PageProps) => {
  const { collection, items, intro } = await loadCollection(params);

  return (
    <CatalogPage
      kind={collection.kind}
      title={collection.title}
      priceTitle={collection.searchTitle}
      intro={intro}
      crumbs={[CATALOG_LINKS[collection.kind], getCollectionLink(collection)]}
      items={items}
    />
  );
};

export default CollectionPage;
