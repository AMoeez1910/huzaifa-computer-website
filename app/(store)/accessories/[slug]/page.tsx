import {
  ProductPage,
  productMetadata,
} from "@/components/catalog/product-page";
import { getItems } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const items = await getItems("accessories");
  return items.map((item) => ({ slug: item.href.split("/").at(-1)! }));
}

export async function generateMetadata({ params }: Props) {
  return productMetadata("accessories", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ProductPage kind="accessories" slug={(await params).slug} />;
}
