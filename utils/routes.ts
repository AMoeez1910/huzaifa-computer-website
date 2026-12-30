import { CATALOG_LINKS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import type { CatalogKind, CatalogRow } from "@/types/catalog";

export const makeCollectionRoute = (slug: string) =>
  `${ROUTES.COLLECTIONS}/${slug}`;

export const makeProductRoute = (kind: CatalogKind, slug: CatalogRow["id"]) =>
  `${CATALOG_LINKS[kind].href}/${slug}`;

export const makeOffersRoute = (kind: CatalogKind) =>
  `${CATALOG_LINKS[kind].href}?offers=true`;

export const makeShareImageRoute = (productRoute: string) =>
  `${ROUTES.SHARE}${productRoute}.png`;

export const makeAdminProductsRoute = (kind: CatalogKind) =>
  `${ROUTES.ADMIN_PRODUCTS}?tab=${kind}`;

export const makeAdminAddRoute = (kind: CatalogKind) =>
  `${ROUTES.ADMIN_PRODUCTS}/${kind}/add`;

export const makeAdminCopyRoute = (kind: CatalogKind, id: CatalogRow["id"]) =>
  `${makeAdminAddRoute(kind)}?copy=${id}`;

export const makeAdminEditRoute = (kind: CatalogKind, id: CatalogRow["id"]) =>
  `${ROUTES.ADMIN_PRODUCTS}/${kind}/edit/${id}`;
