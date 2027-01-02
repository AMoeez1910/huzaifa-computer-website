import "server-only";
import { cache } from "react";
import { DEFAULT_CAMPAIGN, DEFAULT_STORE } from "@/constants/settings";
import { readSetting } from "@/repositories/settings";
import {
  campaignSchema,
  storeSchema,
  type Campaign,
  type StoreDetails,
} from "@/schemas/settings";
import { getCampaignStatus } from "@/utils/campaign";

interface Settings {
  campaign: Campaign;
  store: StoreDetails;
}

export const getSettings = cache(async (): Promise<Settings> => {
  const campaign = campaignSchema.safeParse(await readSetting("campaign"));
  const store = storeSchema.safeParse(await readSetting("store"));

  return {
    campaign: campaign.success ? campaign.data : DEFAULT_CAMPAIGN,
    store: store.success ? store.data : DEFAULT_STORE,
  };
});

export const getLiveCampaign = async (): Promise<Campaign | null> => {
  const { campaign } = await getSettings();
  return getCampaignStatus(campaign) === "live" ? campaign : null;
};
