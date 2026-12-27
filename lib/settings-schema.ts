import { z } from "zod";

const isoDate = z.iso.date("Pick a date");
const time = z.string().regex(/^\d{2}:\d{2}$/, "Pick a time");

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const campaignSchema = z
  .object({
    enabled: z.boolean(),
    startsOn: isoDate,
    endsOn: isoDate,
    bannerText: z.string().trim().min(1, "Write the banner text").max(120),
    bigText: z.string().trim().min(1, "Write the large text").max(8),
    headline: z.string().trim().min(1, "Write a headline").max(40),
    message: z.string().trim().max(140),
    discountPercent: z.number().int().min(0).max(90),
    appliesTo: z.enum(["all", "printers", "accessories"]),
    /** Empty string means every brand. */
    brand: z.string(),
  })
  .refine((c) => c.endsOn >= c.startsOn, {
    path: ["endsOn"],
    message: "The end date is before the start date",
  });

export const storeSchema = z
  .object({
    phone: z
      .string()
      .trim()
      .regex(/^\+\d[\d ]{8,16}$/, "Use the full number, like +92 300 1234567"),
    whatsapp: z
      .string()
      .trim()
      .regex(/^\+\d[\d ]{8,16}$/, "Use the full number, like +92 300 1234567"),
    email: z.email("Enter a valid email address"),
    shop: z.string().trim().min(1, "Enter the shop number and building"),
    street: z.string().trim().min(1, "Enter the street"),
    city: z.string().trim().min(1, "Enter the city"),
    postalCode: z.string().trim(),
    openDays: z.array(z.enum(WEEKDAYS)).min(1, "Choose at least one day"),
    opensAt: time,
    closesAt: time,
  })
  .refine((s) => s.closesAt > s.opensAt, {
    path: ["closesAt"],
    message: "Closing time must be after opening time",
  });

export type Campaign = z.infer<typeof campaignSchema>;
export type StoreDetails = z.infer<typeof storeSchema>;

export const settingSchemas = { campaign: campaignSchema, store: storeSchema };
export type SettingKey = keyof typeof settingSchemas;

/** Used until the admin saves their own values. */
export const DEFAULT_CAMPAIGN: Campaign = {
  enabled: true,
  startsOn: "2026-12-28",
  endsOn: "2027-01-15",
  bannerText: "Happy New Year from Huzaifa Computer",
  bigText: "2027",
  headline: "Happy New Year",
  message: "Start the year with a printer that is ready for work.",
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
  openDays: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
  opensAt: "09:00",
  closesAt: "21:00",
};

/** Today's date in Pakistan as YYYY-MM-DD, so offers switch at local midnight. */
function todayInPakistan(now: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(
    now,
  );
}

export type CampaignStatus = "off" | "scheduled" | "live" | "ended";

export function getCampaignStatus(
  campaign: Campaign,
  now = new Date(),
): CampaignStatus {
  if (!campaign.enabled) return "off";
  const today = todayInPakistan(now);
  if (today < campaign.startsOn) return "scheduled";
  if (today > campaign.endsOn) return "ended";
  return "live";
}

/** "15 January" */
export function formatDay(isoDay: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${isoDay}T00:00:00Z`));
}
