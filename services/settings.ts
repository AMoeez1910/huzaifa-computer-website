import "server-only";
import { cache } from "react";
import { DEFAULT_CAMPAIGN, DEFAULT_STORE } from "@/constants/settings";
import { changeRows, readRow } from "@/lib/database";
import {
  campaignSchema,
  storeSchema,
  type Campaign,
  type SettingKey,
  type StoreDetails,
} from "@/schemas/settings";
import { getCampaignStatus } from "@/utils/campaign";

interface Settings {
  campaign: Campaign;
  store: StoreDetails;
}

const readSetting = async (key: SettingKey): Promise<unknown> => {
  const row = await readRow("select value from settings where key = :key", {
    key,
  });
  return row && JSON.parse(String(row.value));
};

export const writeSetting = async (
  key: SettingKey,
  value: Campaign | StoreDetails,
) =>
  changeRows(
    "insert or replace into settings (key, value) values (:key, :value)",
    { key, value: JSON.stringify(value) },
  );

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
