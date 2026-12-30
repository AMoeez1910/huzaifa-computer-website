import { ProductPage } from "@/components/catalog/product-page";
import { findItem, getItems } from "@/services/catalog";
import { getItemMetadata } from "@/utils/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const generateStaticParams = async () =>
  (await getItems("accessories")).map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: PageProps) =>
  getItemMetadata(await findItem("accessories", (await params).slug));

const AccessoryPage = async ({ params }: PageProps) => (
  <ProductPage kind="accessories" slug={(await params).slug} />
);

export default AccessoryPage;
