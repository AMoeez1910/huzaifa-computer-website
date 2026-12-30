import {
  ProductPage,
  productMetadata,
} from "@/components/catalog/product-page";
import { getItems, itemSlug } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const items = await getItems("printers");
  return items.map((item) => ({ slug: itemSlug(item) }));
}

export async function generateMetadata({ params }: Props) {
  return productMetadata("printers", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ProductPage kind="printers" slug={(await params).slug} />;
}
