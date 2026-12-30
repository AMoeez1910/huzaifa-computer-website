import { z } from "zod";
import { WEEKDAYS } from "@/constants/settings";

const phoneNumber = z
  .string()
  .trim()
  .regex(/^\+\d[\d ]{8,16}$/, "Use the full number, like +92 300 1234567");
const isoDate = z.iso.date("Pick a date");
const time = z.string().regex(/^\d{2}:\d{2}$/, "Pick a time");

export const campaignSchema = z
  .object({
    enabled: z.boolean(),
    startsOn: isoDate,
    endsOn: isoDate,
    bannerText: z.string().trim().min(1, "Write the banner text").max(120),
    discountPercent: z.number().int().min(0).max(90),
    appliesTo: z.enum(["all", "printers", "accessories"]),
    brand: z.string(),
  })
  .refine((c) => c.endsOn >= c.startsOn, {
    path: ["endsOn"],
    message: "The end date is before the start date",
  });

export const storeSchema = z
  .object({
    phone: phoneNumber,
    whatsapp: phoneNumber,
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
