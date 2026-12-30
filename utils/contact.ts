import { ORDER_TEXT } from "@/constants/contact";
import { WEEKDAYS } from "@/constants/settings";
import type { StoreDetails } from "@/schemas/settings";
import type { CatalogItem } from "@/types/catalog";
import { formatPrice } from "@/utils/pricing";
import { getAbsoluteUrl } from "@/utils/url";

const getDigits = (phone: string) => phone.replace(/\D/g, "");

export const getPhoneUrl = (store: StoreDetails) =>
  `tel:+${getDigits(store.phone)}`;

export const getWhatsappUrl = (store: StoreDetails, message?: string) => {
  const url = `https://wa.me/${getDigits(store.whatsapp)}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
};

export const getOrderText = (item: CatalogItem) => {
  const pricedState = item.price ? "available" : "unpriced";
  return ORDER_TEXT[item.soldOut ? "soldOut" : pricedState];
};

export const getOrderMessage = (item: CatalogItem) =>
  [
    getOrderText(item).opening,
    "",
    item.name,
    item.price && formatPrice(item.price.amount),
    getAbsoluteUrl(item.href),
  ]
    .filter((line) => line !== null)
    .join("\n");

const formatTime = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  const suffix = hour < 12 ? "AM" : "PM";
  const minutes = minute ? `:${String(minute).padStart(2, "0")}` : "";
  return `${hour % 12 || 12}${minutes} ${suffix}`;
};

export const formatHours = (store: StoreDetails) =>
  `${formatTime(store.opensAt)} to ${formatTime(store.closesAt)}`;

export const groupOpenDays = (openDays: StoreDetails["openDays"]) => {
  const groups: { first: string; last: string; isOpen: boolean }[] = [];
  for (const day of WEEKDAYS) {
    const isOpen = openDays.includes(day);
    const current = groups.at(-1);
    if (current?.isOpen === isOpen) current.last = day;
    else groups.push({ first: day, last: day, isOpen });
  }
  return groups.map(({ first, last, isOpen }) => ({
    days: first === last ? first : `${first} to ${last}`,
    isOpen,
  }));
};
