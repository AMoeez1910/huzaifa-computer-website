import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import {
  DEFAULT_CAMPAIGN,
  DEFAULT_STORE,
  campaignSchema,
  getCampaignStatus,
  storeSchema,
  type Campaign,
  type StoreDetails,
} from "@/lib/settings-schema";

interface Settings {
  campaign: Campaign;
  store: StoreDetails;
}

export const getSettings = cache(async (): Promise<Settings> => {
  const { data, error } = await createPublicClient("settings")
    .from("site_settings")
    .select("key, value");

  if (error) {
    console.warn(`Using default site settings: ${error.message}`);
  }
  const saved = new Map(data?.map((row) => [row.key, row.value]));
  const campaign = campaignSchema.safeParse(saved.get("campaign"));
  const store = storeSchema.safeParse(saved.get("store"));

  return {
    campaign: campaign.success ? campaign.data : DEFAULT_CAMPAIGN,
    store: store.success ? store.data : DEFAULT_STORE,
  };
});

export const getLiveCampaign = async (): Promise<Campaign | null> => {
  const { campaign } = await getSettings();
  return getCampaignStatus(campaign) === "live" ? campaign : null;
};
