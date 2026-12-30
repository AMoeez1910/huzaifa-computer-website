import { ProductPage } from "@/components/catalog/product-page";
import { findItem, getItems } from "@/services/catalog";
import { getItemMetadata } from "@/utils/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const generateStaticParams = async () =>
  (await getItems("printers")).map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: PageProps) =>
  getItemMetadata(await findItem("printers", (await params).slug));

const PrinterPage = async ({ params }: PageProps) => (
  <ProductPage kind="printers" slug={(await params).slug} />
);

export default PrinterPage;
