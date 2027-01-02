import type { Collection } from "@/constants/collections";
import { CATALOG_LINKS, FOOTER_LINKS } from "@/constants/navigation";
import type { Campaign } from "@/schemas/settings";
import type { MenuGroup, PageLink } from "@/types/navigation";
import { getCollectionLink } from "@/utils/collections";
import { makeOffersRoute } from "@/utils/routes";

const MENU_GROUPS = ["Technology", "Brand", "Use"] as const;

export const getMenu = (collections: Collection[]): MenuGroup[] =>
  MENU_GROUPS.map((heading) => ({
    heading,
    links: collections
      .filter(({ group }) => group === heading)
      .map(getCollectionLink),
  })).filter(({ links }) => links.length > 0);

export const getFooterMenu = (collections: Collection[]): MenuGroup[] =>
  [
    { heading: "Shop", links: FOOTER_LINKS },
    {
      heading: "Brands",
      links: collections
        .filter(({ group }) => group === "Brand")
        .map((collection) => ({
          ...getCollectionLink(collection),
          label: collection.title,
        })),
    },
  ].filter(({ links }) => links.length > 0);

export const getCampaignLink = ({
  discountPercent,
  appliesTo,
}: Campaign): PageLink => {
  const kind = appliesTo === "accessories" ? "accessories" : "printers";
  return discountPercent > 0
    ? { label: "See offers", href: makeOffersRoute(kind) }
    : { label: `Browse ${kind}`, href: CATALOG_LINKS[kind].href };
};
