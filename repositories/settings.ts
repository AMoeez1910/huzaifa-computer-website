import "server-only";
import { eq } from "drizzle-orm";
import { getDatabase } from "@/lib/database";
import type { Campaign, SettingKey, StoreDetails } from "@/schemas/settings";
import { settings } from "@/schemas/tables";

export const readSetting = async (key: SettingKey) => {
  const db = await getDatabase();
  return db.select().from(settings).where(eq(settings.key, key)).get()?.value;
};

export const writeSetting = async (
  key: SettingKey,
  value: Campaign | StoreDetails,
) => {
  const db = await getDatabase();
  const { changes } = db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } })
    .run();
  return changes > 0;
};
