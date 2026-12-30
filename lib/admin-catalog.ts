import "server-only";
import { richTextToPlain } from "@/lib/rich-text";
import {
  DEFAULT_CAMPAIGN,
  DEFAULT_STORE,
  settingSchemas,
  type SettingKey,
} from "@/lib/settings-schema";
import { createClient } from "@/lib/supabase/server";
import type { CatalogKind, CatalogRow } from "@/types/catalog";

/** Postgres codes for an id that is not a number or UUID, or is too large. */
const INVALID_ID_CODES = ["22P02", "22003"];

/** Every product of a kind, hidden ones included, always fresh. */
export async function getAdminRows(kind: CatalogKind): Promise<CatalogRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(kind)
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load ${kind}: ${error.message}`);
  return data;
}

export async function getAdminRow(
  kind: CatalogKind,
  id: string,
): Promise<CatalogRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(kind)
    .select("*")
    .eq("id", id)
    .maybeSingle();
  // An address with a mistyped id is a missing product, not a failed read.
  if (error && !INVALID_ID_CODES.includes(error.code)) {
    throw new Error(`Could not load ${kind} ${id}: ${error.message}`);
  }
  return data;
}

/**
 * One saved setting. Fails rather than showing defaults that the admin could
 * save over the real values.
 */
async function getAdminSetting(key: SettingKey) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  if (error) throw new Error(`Could not load ${key}: ${error.message}`);
  return data?.value;
}

export async function getAdminStore() {
  const saved = await getAdminSetting("store");
  return saved ? settingSchemas.store.parse(saved) : DEFAULT_STORE;
}

export async function getAdminCampaign() {
  const saved = await getAdminSetting("campaign");
  return saved ? settingSchemas.campaign.parse(saved) : DEFAULT_CAMPAIGN;
}

/** What the product form needs to show which printers a cartridge fits. */
export async function getPrintersToMatch() {
  return (await getAdminRows("printers"))
    .filter((row) => row.is_active)
    .map((row) => ({
      name: row.name,
      description: richTextToPlain(row.description),
    }));
}
