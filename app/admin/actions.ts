"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CATALOG_KINDS } from "@/constants/catalog";
import { ROUTES } from "@/constants/routes";
import type { CacheTag } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import {
  productPatchSchemas,
  productSchemas,
  type ProductPatch,
} from "@/schemas/product";
import { settingSchemas, type SettingKey } from "@/schemas/settings";
import { getAdminUser } from "@/services/auth";

export type ActionResult = { ok: true } | { ok: false; message: string };

const kindSchema = z.enum(CATALOG_KINDS);
const idSchema = z.union([z.string().min(1), z.number()]);

interface WriteResult {
  data: unknown[] | null;
  error: { message: string } | null;
}

const UNCONFIRMED_MESSAGE =
  "We could not confirm this was saved. Check it before you try again.";

const runAsAdmin = async (
  tag: CacheTag,
  change: (
    supabase: Awaited<ReturnType<typeof createClient>>,
  ) => Promise<WriteResult>,
): Promise<ActionResult> => {
  if (!(await getAdminUser())) {
    return { ok: false, message: "You are signed out. Sign in and try again." };
  }
  let result: WriteResult;
  try {
    result = await change(await createClient());
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { ok: false, message: error.issues[0].message };
    }
    console.error(error);
    return { ok: false, message: UNCONFIRMED_MESSAGE };
  }
  if (result.error) {
    console.error(result.error);
    return { ok: false, message: UNCONFIRMED_MESSAGE };
  }
  if (!result.data?.length) {
    return {
      ok: false,
      message: "Your account is not allowed to make this change.",
    };
  }
  updateTag(tag);
  return { ok: true };
};

export const saveProduct = async (
  kindInput: string,
  id: string | number | null,
  input: unknown,
): Promise<ActionResult> =>
  runAsAdmin("catalog", async (supabase) => {
    const kind = kindSchema.parse(kindInput);
    const values = productSchemas[kind].parse(input);
    const table = supabase.from(kind);
    return id === null
      ? table.insert(values).select("id")
      : table.update(values).eq("id", idSchema.parse(id)).select("id");
  });

export const updateProduct = async (
  kindInput: string,
  id: string | number,
  patch: ProductPatch,
): Promise<ActionResult> =>
  runAsAdmin("catalog", async (supabase) => {
    const kind = kindSchema.parse(kindInput);
    return supabase
      .from(kind)
      .update(productPatchSchemas[kind].parse(patch))
      .eq("id", idSchema.parse(id))
      .select("id");
  });

export const deleteProduct = async (
  kindInput: string,
  id: string | number,
): Promise<ActionResult> =>
  runAsAdmin("catalog", async (supabase) => {
    const kind = kindSchema.parse(kindInput);
    return supabase
      .from(kind)
      .delete()
      .eq("id", idSchema.parse(id))
      .select("id");
  });

export const saveSetting = async (
  key: SettingKey,
  input: unknown,
): Promise<ActionResult> =>
  runAsAdmin("settings", async (supabase) => {
    const value = settingSchemas[key].parse(input);
    return supabase
      .from("site_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() })
      .select("key");
  });

export const signOut = async () => {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(ROUTES.ADMIN_LOGIN);
};
