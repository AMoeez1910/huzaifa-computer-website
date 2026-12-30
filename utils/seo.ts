import type { Metadata } from "next";
import { ROUTES } from "@/constants/routes";
import { SHARE_IMAGE_SIZE, SITE_NAME } from "@/constants/site";
import type { CatalogItem } from "@/types/catalog";
import { formatPrice } from "@/utils/pricing";
import { makeShareImageRoute } from "@/utils/routes";

const MAX_DESCRIPTION = 158;
const MAX_TITLE = 65;

export const NOT_FOUND_TITLE = "Page not found";

const shorten = (text: string) => {
  if (text.length <= MAX_DESCRIPTION) return text;
  const lastSpace = text.lastIndexOf(" ", MAX_DESCRIPTION - 1);
  return `${text.slice(0, lastSpace).replace(/[\s,.;:]+$/, "")}…`;
};

const sentenceList = new Intl.ListFormat("en-GB");

export const getItemSummary = (item: CatalogItem) => {
  if (item.kind === "accessories") {
    if (item.worksWith.length > 0) {
      const names = item.worksWith.slice(0, 3).map(({ label }) => label);
      if (item.worksWith.length > 3) names.push("other printers");
      return `${item.name} works with ${sentenceList.format(names)}.`;
    }
    return `${item.name}, from our ${item.category.toLowerCase()} range.`;
  }
  const machine =
    item.category === "Scanner"
      ? "scanner"
      : [
          item.type?.toLowerCase(),
          item.function === "All-in-One" && "all-in-one",
          item.category,
          "printer",
        ]
          .filter(Boolean)
          .join(" ");
  const usage = item.usage.map((use) => use.toLowerCase());
  const audience = usage.length ? ` for ${sentenceList.format(usage)} use` : "";
  return `${item.name} is a ${item.condition?.toLowerCase()} ${machine}${audience}.`;
};

const getItemTitle = (item: CatalogItem) => {
  if (!item.price) return `${item.name} in Pakistan`;
  const title = `${item.name} price in Pakistan`;
  const withPrice = `${title}: ${formatPrice(item.price.amount)}`;
  return withPrice.length <= MAX_TITLE ? withPrice : title;
};

const getItemDescription = (item: CatalogItem) => {
  const price = item.price
    ? `Price ${formatPrice(item.price.amount)}.`
    : "Ask us for the price.";
  const stock = item.soldOut ? "Out of stock." : "In stock.";
  return shorten(
    `${price} ${stock} ${getItemSummary(item)} Delivery all over Pakistan.`,
  );
};

interface PageMetadataParams {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string };
  index?: boolean;
}

export const getPageMetadata = ({
  title,
  description,
  path,
  image,
  index = true,
}: PageMetadataParams): Metadata => {
  const fitsShopName = `${title} | ${SITE_NAME}`.length <= MAX_TITLE;
  const shareImage = {
    ...SHARE_IMAGE_SIZE,
    type: "image/png",
    ...(image ?? { url: ROUTES.SHARE_IMAGE, alt: SITE_NAME }),
  };
  return {
    title: fitsShopName ? title : { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_PK",
      type: "website",
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage],
    },
    ...(!index && { robots: { index: false, follow: true } }),
  };
};

export const getItemMetadata = (item: CatalogItem | null): Metadata =>
  item
    ? getPageMetadata({
        title: getItemTitle(item),
        description: getItemDescription(item),
        path: item.href,
        image: { url: makeShareImageRoute(item.href), alt: item.name },
      })
    : { title: NOT_FOUND_TITLE };
