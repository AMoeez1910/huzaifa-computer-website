import { findItem } from "@/services/catalog";
import { readPhoto } from "@/services/photos";
import { toCatalogKind } from "@/utils/catalog";
import { drawProductShareImage } from "@/utils/share-image";

interface RouteProps {
  params: Promise<{ kind: string; file: string }>;
}

export const GET = async (_request: Request, { params }: RouteProps) => {
  const { kind, file } = await params;
  const match = toCatalogKind(kind);
  const item = match && (await findItem(match, file.replace(/\.png$/, "")));
  return item
    ? drawProductShareImage(item, await readPhoto(item.images[0]))
    : new Response("Not found", { status: 404 });
};
