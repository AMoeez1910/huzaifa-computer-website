import type { CatalogItem } from "@/types/catalog";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

type AnalyticsEvent =
  "generate_lead" | "search" | "select_promotion" | "view_item";

export const track = (
  event: AnalyticsEvent,
  params: Record<string, unknown>,
) => {
  window.gtag?.("event", event, params);
};

export const getItemParams = (item: CatalogItem) => ({
  currency: "PKR",
  value: item.price?.amount ?? 0,
  items: [
    {
      item_id: item.id,
      item_name: item.name,
      item_brand: item.brand ?? undefined,
      item_category: item.category,
      price: item.price?.amount,
      quantity: 1,
    },
  ],
});
