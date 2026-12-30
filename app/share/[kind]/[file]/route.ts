import { CATALOG_KINDS } from "@/constants/catalog";
import { findItem, getItems } from "@/services/catalog";
import { toCatalogKind } from "@/utils/catalog";
import { drawProductShareImage } from "@/utils/share-image";

interface RouteProps {
  params: Promise<{ kind: string; file: string }>;
}

export const revalidate = 300;

export const generateStaticParams = async () => {
  const items = (await Promise.all(CATALOG_KINDS.map(getItems))).flat();
  return items.map(({ kind, slug }) => ({ kind, file: `${slug}.png` }));
};

export const GET = async (_request: Request, { params }: RouteProps) => {
  const { kind, file } = await params;
  const match = toCatalogKind(kind);
  const item = match && (await findItem(match, file.replace(/\.png$/, "")));
  return item
    ? drawProductShareImage(item)
    : new Response("Not found", { status: 404 });
};
