import type { MetadataRoute } from "next";
import { getItems } from "@/lib/catalog";
import { COLLECTIONS, isWorthIndexing } from "@/lib/collections";
import { absoluteUrl } from "@/lib/site";
import type { CatalogItem } from "@/types/catalog";

const lastChange = (items: CatalogItem[]) =>
  items
    .map((item) => item.updatedAt)
    .sort()
    .at(-1);

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const [printers, accessories] = await Promise.all([
    getItems("printers"),
    getItems("accessories"),
  ]);
  const catalog = { printers, accessories };
  const collections = COLLECTIONS.map(({ slug, kind, matches }) => ({
    slug,
    items: catalog[kind].filter(matches),
  })).filter(({ items }) => isWorthIndexing(items));

  return [
    { url: absoluteUrl("/"), lastModified: lastChange(printers) },
    { url: absoluteUrl("/printers"), lastModified: lastChange(printers) },
    {
      url: absoluteUrl("/accessories"),
      lastModified: lastChange(accessories),
    },
    { url: absoluteUrl("/printer-repair") },
    ...collections.map(({ slug, items }) => ({
      url: absoluteUrl(`/collections/${slug}`),
      lastModified: lastChange(items),
    })),
    ...[...printers, ...accessories].map((item) => ({
      url: absoluteUrl(item.href),
      lastModified: item.updatedAt,
      images: item.images,
    })),
  ];
};

export default sitemap;
