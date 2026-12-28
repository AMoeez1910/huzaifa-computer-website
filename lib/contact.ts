import { formatPrice } from "@/lib/pricing";
import type { StoreDetails } from "@/lib/settings-schema";
import { absoluteUrl } from "@/lib/site";
import type { CatalogItem } from "@/types/catalog";

const digits = (phone: string) => phone.replace(/\D/g, "");

export function telUrl(store: StoreDetails) {
  return `tel:+${digits(store.phone)}`;
}

export function whatsappUrl(store: StoreDetails, message?: string) {
  const url = `https://wa.me/${digits(store.whatsapp)}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}

/** The message a customer sends: names the product and price so staff can reply at once. */
export function orderMessage(item: CatalogItem) {
  let opening = "Hi, I would like to order this. Is it available?";
  if (!item.price) opening = "Hi, what is the price of this? Is it available?";
  if (item.soldOut) {
    opening =
      "Hi, this is sold out on your website. Will it be back, or do you have something similar?";
  }
  return [
    opening,
    "",
    item.name,
    item.price && formatPrice(item.price.amount),
    absoluteUrl(item.href),
  ]
    .filter((line) => line !== null)
    .join("\n");
}

/** Asks for the two things staff need to know about a repair. */
export const REPAIR_MESSAGE =
  "Hi, my printer needs a repair.\n\nPrinter model:\nWhat is wrong:";

/** Asks for the two things staff need to price a large order. */
export const BULK_MESSAGE =
  "Hi, I want to buy in bulk.\n\nWhat I need:\nHow many:";

function formatTime(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  const suffix = hour < 12 ? "AM" : "PM";
  const minutes = minute ? `:${String(minute).padStart(2, "0")}` : "";
  return `${hour % 12 || 12}${minutes} ${suffix}`;
}

/** "9 AM to 9 PM" */
export function formatHours(store: StoreDetails) {
  return `${formatTime(store.opensAt)} to ${formatTime(store.closesAt)}`;
}
