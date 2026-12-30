import {
  ProductPage,
  productMetadata,
} from "@/components/catalog/product-page";
import { getItems, itemSlug } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => {
  const items = await getItems("accessories");
  return items.map((item) => ({ slug: itemSlug(item) }));
};

export const generateMetadata = async ({ params }: Props) =>
  productMetadata("accessories", (await params).slug);

const Page = async ({ params }: Props) => (
  <ProductPage kind="accessories" slug={(await params).slug} />
);

export default Page;
