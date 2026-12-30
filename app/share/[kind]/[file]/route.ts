import { getItems } from "@/lib/catalog";
import { productShareImage, shareImageFile } from "@/lib/share-image";
import { CATALOG_KINDS } from "@/types/catalog";

type Props = { params: Promise<{ kind: string; file: string }> };

export const revalidate = 300;

export const generateStaticParams = async () => {
  const items = (await Promise.all(CATALOG_KINDS.map(getItems))).flat();
  return items.map((item) => ({ kind: item.kind, file: shareImageFile(item) }));
};

export const GET = async (_request: Request, { params }: Props) => {
  const { kind, file } = await params;
  const match = CATALOG_KINDS.find((k) => k === kind);
  const image =
    match && (await productShareImage(match, file.replace(/\.png$/, "")));
  return image || new Response("Not found", { status: 404 });
};
