import type { Metadata } from "next";
import { formatPrice } from "@/lib/pricing";
import { SITE_NAME } from "@/lib/site";
import type { CatalogItem } from "@/types/catalog";

const MAX_DESCRIPTION = 158;
/** Google cuts titles at roughly this length. */
const MAX_TITLE = 65;

function shorten(text: string) {
  if (text.length <= MAX_DESCRIPTION) return text;
  const lastSpace = text.lastIndexOf(" ", MAX_DESCRIPTION - 1);
  return `${text.slice(0, lastSpace).replace(/[\s,.;:]+$/, "")}…`;
}

/** "Home, Business and Enterprise" */
const sentenceList = new Intl.ListFormat("en-GB");

/** One factual sentence from the product's own fields. */
export function summarise(item: CatalogItem) {
  if (item.kind === "accessories") {
    if (item.worksWith.length > 0) {
      const names = item.worksWith.slice(0, 3).map(({ name }) => name);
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
}

/** "HP LaserJet P1005 price in Pakistan: PKR 20,000", as far as it fits. */
export function itemTitle(item: CatalogItem) {
  if (!item.price) return `${item.name} in Pakistan`;
  const title = `${item.name} price in Pakistan`;
  const withPrice = `${title}: ${formatPrice(item.price.amount)}`;
  return withPrice.length <= MAX_TITLE ? withPrice : title;
}

/** Starts with the price and stock, so search results never cut them off. */
export function itemMetaDescription(item: CatalogItem) {
  const price = item.price
    ? `Price ${formatPrice(item.price.amount)}.`
    : "Ask us for the price.";
  const stock = item.soldOut ? "Sold out." : "In stock.";
  return shorten(
    `${price} ${stock} ${summarise(item)} Delivery all over Pakistan.`,
  );
}

/** The size WhatsApp, Facebook, X and LinkedIn show in full width. */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/** The product's own picture: its photo, name and price. */
export function itemShareImage(item: CatalogItem) {
  return { url: `/share${item.href}.png`, alt: item.name };
}

/** Title, description, canonical URL and share card for one page. */
export function pageMetadata({
  title,
  description,
  path,
  image,
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string };
  index?: boolean;
}): Metadata {
  // The layout adds the shop name to titles, unless that makes them too long.
  const fitsShopName = `${title} | ${SITE_NAME}`.length <= MAX_TITLE;
  const shareImage = {
    ...SHARE_IMAGE_SIZE,
    type: "image/png",
    ...(image ?? { url: "/opengraph-image", alt: SITE_NAME }),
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
}
