import { getItems } from "@/lib/catalog";
import { getStockedCollections } from "@/lib/collections";
import { formatHours, whatsappUrl } from "@/lib/contact";
import { formatPrice } from "@/lib/pricing";
import { summarise } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { SITE_NAME, SOCIAL_LINKS, absoluteUrl } from "@/lib/site";
import type { CatalogItem } from "@/types/catalog";

export const revalidate = 300;

function productLine(item: CatalogItem) {
  const price = item.price
    ? formatPrice(item.price.amount)
    : "Ask for the price";
  const stock = item.soldOut ? "Sold out" : "In stock";
  return `- [${item.name}](${absoluteUrl(item.href)}): ${summarise(item)} ${price}. ${stock}.`;
}

/** A plain summary of the shop for AI assistants. See https://llmstxt.org */
export async function GET() {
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
- WhatsApp: ${whatsappUrl(store)}
- Email: ${store.email}
${SOCIAL_LINKS.map(({ label, href }) => `- ${label}: ${href}`).join("\n")}
- Open: ${store.openDays.join(", ")}, ${formatHours(store)}
- How to order: there is no online checkout. Message on WhatsApp, call, or visit the shop. Staff confirm the printer is available before you pay.
- Delivery: all over Pakistan, or collect from the shop.
- Bulk orders: send the list of printers, toner, ink or paper and the quantities by WhatsApp to get a price.

## Main pages

- [All printers](${absoluteUrl("/printers")}): every printer with its price
- [Accessories](${absoluteUrl("/accessories")}): toner, ink and paper
- [Printer repair](${absoluteUrl("/printer-repair")}): how to get a printer repaired, and what to check first
${collections.map((c) => `- [${c.title}](${absoluteUrl(`/collections/${c.slug}`)}): ${c.intro}`).join("\n")}

## Printers

${printers.map(productLine).join("\n")}

## Accessories

${accessories.map(productLine).join("\n")}
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
