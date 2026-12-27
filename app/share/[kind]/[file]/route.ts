import { getItems } from "@/lib/catalog";
import { productShareImage, shareImageFile } from "@/lib/share-image";
import { CATALOG_KINDS } from "@/types/catalog";

type Props = { params: Promise<{ kind: string; file: string }> };

// Photos and prices change, so pictures refresh along with the pages.
export const revalidate = 300;

export async function generateStaticParams() {
  const items = (await Promise.all(CATALOG_KINDS.map(getItems))).flat();
  return items.map((item) => ({ kind: item.kind, file: shareImageFile(item) }));
}

export async function GET(_request: Request, { params }: Props) {
  const { kind, file } = await params;
  const match = CATALOG_KINDS.find((k) => k === kind);
  const image =
    match && (await productShareImage(match, file.replace(/\.png$/, "")));
  return image || new Response("Not found", { status: 404 });
}
