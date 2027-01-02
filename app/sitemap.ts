import type { MetadataRoute } from "next";
import { COLLECTIONS } from "@/constants/collections";
import { ROUTES } from "@/constants/routes";
import { getItems } from "@/services/catalog";
import type { CatalogItem } from "@/types/catalog";
import { checkIsWorthIndexing } from "@/utils/collections";
import { makeCollectionRoute } from "@/utils/routes";
import { getAbsoluteUrl } from "@/utils/url";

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
  })).filter(({ items }) => checkIsWorthIndexing(items));

  return [
    { url: getAbsoluteUrl(ROUTES.HOME), lastModified: lastChange(printers) },
    {
      url: getAbsoluteUrl(ROUTES.PRINTERS),
      lastModified: lastChange(printers),
    },
    {
      url: getAbsoluteUrl(ROUTES.ACCESSORIES),
      lastModified: lastChange(accessories),
    },
    { url: getAbsoluteUrl(ROUTES.PRINTER_REPAIR) },
    { url: getAbsoluteUrl(ROUTES.PRIVACY) },
    ...collections.map(({ slug, items }) => ({
      url: getAbsoluteUrl(makeCollectionRoute(slug)),
      lastModified: lastChange(items),
    })),
    ...[...printers, ...accessories].map((item) => ({
      url: getAbsoluteUrl(item.href),
      lastModified: item.updatedAt,
      images: item.images.map(getAbsoluteUrl),
    })),
  ];
};

export default sitemap;
