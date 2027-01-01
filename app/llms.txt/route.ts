import { SOCIAL_LINKS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { SITE_NAME } from "@/constants/site";
import { getItems } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import type { CatalogItem } from "@/types/catalog";
import { getStockedCollections } from "@/utils/collections";
import { formatHours, getWhatsappUrl } from "@/utils/contact";
import { formatPrice } from "@/utils/pricing";
import { makeCollectionRoute } from "@/utils/routes";
import { getItemSummary } from "@/utils/seo";
import { getAbsoluteUrl } from "@/utils/url";

export const revalidate = 300;

const formatProduct = (item: CatalogItem) => {
  const price = item.price
    ? formatPrice(item.price.amount)
    : "Ask for the price";
  const stock = item.soldOut ? "Out of stock" : "In stock";
  return `- [${item.name}](${getAbsoluteUrl(item.href)}): ${getItemSummary(item)} ${price}. ${stock}.`;
};

export const GET = async () => {
  const [{ store }, printers, accessories] = await Promise.all([
    getSettings(),
    getItems("printers"),
    getItems("accessories"),
  ]);
  const collections = getStockedCollections([...printers, ...accessories]);

  const text = `# ${SITE_NAME}

> Printer shop in Hafeez Centre, Lahore, Pakistan. Sells new and used printers, toner, ink and paper, and repairs printers. Prices are in Pakistani rupees (PKR).

- Address: ${store.shop}, ${store.street}, ${store.city} ${store.postalCode}, Pakistan
- Phone: ${store.phone}
- WhatsApp: ${getWhatsappUrl(store)}
- Email: ${store.email}
${SOCIAL_LINKS.map(({ label, href }) => `- ${label}: ${href}`).join("\n")}
- Open: ${store.openDays.join(", ")}, ${formatHours(store)}
- How to order: there is no online checkout. Message on WhatsApp, call, or visit the shop. Staff confirm the printer is available before you pay.
- Delivery: all over Pakistan, or collect from the shop.
- Bulk orders: send the list of printers, toner, ink or paper and the quantities by WhatsApp to get a price.

## Main pages

- [All printers](${getAbsoluteUrl(ROUTES.PRINTERS)}): every printer with its price
- [Accessories](${getAbsoluteUrl(ROUTES.ACCESSORIES)}): toner, ink and paper
- [Printer repair](${getAbsoluteUrl(ROUTES.PRINTER_REPAIR)}): how to get a printer repaired, and what to check first
- [Privacy policy](${getAbsoluteUrl(ROUTES.PRIVACY)}): what the website records about visits
${collections.map((c) => `- [${c.title}](${getAbsoluteUrl(makeCollectionRoute(c.slug))}): ${c.intro}`).join("\n")}

## Printers

${printers.map(formatProduct).join("\n")}

## Accessories

${accessories.map(formatProduct).join("\n")}
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
