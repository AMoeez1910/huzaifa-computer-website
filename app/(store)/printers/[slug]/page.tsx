import {
  ProductPage,
  productMetadata,
} from "@/components/catalog/product-page";
import { getItems, itemSlug } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => {
  const items = await getItems("printers");
  return items.map((item) => ({ slug: itemSlug(item) }));
};

export const generateMetadata = async ({ params }: Props) =>
  productMetadata("printers", (await params).slug);

const Page = async ({ params }: Props) => (
  <ProductPage kind="printers" slug={(await params).slug} />
);

export default Page;
