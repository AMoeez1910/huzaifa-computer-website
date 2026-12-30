import type { Campaign } from "@/schemas/settings";

type CampaignStatus = "off" | "scheduled" | "live" | "ended";

const getTodayInPakistan = (now: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(now);

export const getCampaignStatus = (
  campaign: Campaign,
  now = new Date(),
): CampaignStatus => {
  if (!campaign.enabled) return "off";
  const today = getTodayInPakistan(now);
  if (today < campaign.startsOn) return "scheduled";
  if (today > campaign.endsOn) return "ended";
  return "live";
};

export const formatDay = (isoDay: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${isoDay}T00:00:00Z`));
