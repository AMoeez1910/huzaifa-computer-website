import "server-only";
import { DEFAULT_CAMPAIGN, DEFAULT_STORE } from "@/constants/settings";
import { createClient } from "@/lib/supabase/server";
import { settingSchemas, type SettingKey } from "@/schemas/settings";
import type { CatalogKind, CatalogRow } from "@/types/catalog";
import { richTextToPlain } from "@/utils/rich-text";

const INVALID_ID_CODES = ["22P02", "22003"];

export const getAdminRows = async (
  kind: CatalogKind,
): Promise<CatalogRow[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(kind)
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load ${kind}: ${error.message}`);
  return data;
};

export const getAdminRow = async (
  kind: CatalogKind,
  id: string,
): Promise<CatalogRow | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(kind)
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error && !INVALID_ID_CODES.includes(error.code)) {
    throw new Error(`Could not load ${kind} ${id}: ${error.message}`);
  }
  return data;
};

const getAdminSetting = async (key: SettingKey) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  if (error) throw new Error(`Could not load ${key}: ${error.message}`);
  return data?.value;
};

export const getAdminStore = async () => {
  const saved = await getAdminSetting("store");
  return saved ? settingSchemas.store.parse(saved) : DEFAULT_STORE;
};

export const getAdminCampaign = async () => {
  const saved = await getAdminSetting("campaign");
  return saved ? settingSchemas.campaign.parse(saved) : DEFAULT_CAMPAIGN;
};

export const getPrintersToMatch = async () =>
  (await getAdminRows("printers"))
    .filter((row) => row.is_active)
    .map((row) => ({
      name: row.name,
      description: richTextToPlain(row.description),
    }));
