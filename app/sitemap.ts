import type { MetadataRoute } from "next";
import { getItems } from "@/lib/catalog";
import { getStockedCollections } from "@/lib/collections";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = (
    await Promise.all([getItems("printers"), getItems("accessories")])
  ).flat();

  return [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/printers") },
    { url: absoluteUrl("/accessories") },
    ...getStockedCollections(items).map(({ slug }) => ({
      url: absoluteUrl(`/collections/${slug}`),
    })),
    ...items.map((item) => ({
      url: absoluteUrl(item.href),
      lastModified: item.updatedAt,
      images: item.images,
    })),
  ];
}
