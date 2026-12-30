import type { Campaign, StoreDetails } from "@/schemas/settings";

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const DEFAULT_CAMPAIGN: Campaign = {
  enabled: false,
  startsOn: "2027-01-01",
  endsOn: "2027-01-31",
  bannerText: "Special offer on printers",
  discountPercent: 0,
  appliesTo: "all",
  brand: "",
};

export const DEFAULT_STORE: StoreDetails = {
  phone: "+92 300 9403751",
  whatsapp: "+92 300 9403751",
  email: "info@huzaifacomputer.pk",
  shop: "Shop # LG-127, Hafeez Centre",
  street: "Main Boulevard, Gulberg",
  city: "Lahore",
  postalCode: "54400",
  openDays: WEEKDAYS.filter((day) => day !== "Sunday"),
  opensAt: "10:00",
  closesAt: "21:00",
};
