"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdminUser } from "@/lib/auth/require-admin";
import {
  productPatchSchemas,
  productSchemas,
  type ProductPatch,
} from "@/lib/product-schema";
import { settingSchemas, type SettingKey } from "@/lib/settings-schema";
import type { CacheTag } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { CATALOG_KINDS } from "@/types/catalog";

export type ActionResult = { ok: true } | { ok: false; message: string };

const kindSchema = z.enum(CATALOG_KINDS);
const idSchema = z.union([z.string().min(1), z.number()]);

/** What Supabase answers to a write that ends in `select`. */
interface WriteResult {
  data: unknown[] | null;
  error: { message: string } | null;
}

/**
 * Runs a change as a signed-in admin, refreshes the storefront, and turns
 * failures into a message the admin can act on.
 */
async function runAsAdmin(
  tag: CacheTag,
  change: (
    supabase: Awaited<ReturnType<typeof createClient>>,
  ) => Promise<WriteResult>,
): Promise<ActionResult> {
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
    return { ok: false, message: "Something went wrong. Nothing was saved." };
  }
  if (result.error) {
    console.error(result.error);
    return {
      ok: false,
      message: "Could not save. Try again, or sign out and back in.",
    };
  }
  // Row-level security hides rows instead of failing, so a write that touched
  // no rows was refused.
  if (!result.data?.length) {
    return {
      ok: false,
      message: "Your account is not allowed to make this change.",
    };
  }
  updateTag(tag);
  return { ok: true };
}

export async function saveProduct(
  kindInput: string,
  id: string | number | null,
  input: unknown,
): Promise<ActionResult> {
  return runAsAdmin("catalog", async (supabase) => {
    const kind = kindSchema.parse(kindInput);
    const values = productSchemas[kind].parse(input);
    const table = supabase.from(kind);
    return id === null
      ? table.insert(values).select("id")
      : table.update(values).eq("id", idSchema.parse(id)).select("id");
  });
}

export async function updateProduct(
  kindInput: string,
  id: string | number,
  patch: ProductPatch,
): Promise<ActionResult> {
  return runAsAdmin("catalog", async (supabase) => {
    const kind = kindSchema.parse(kindInput);
    return supabase
      .from(kind)
      .update(productPatchSchemas[kind].parse(patch))
      .eq("id", idSchema.parse(id))
      .select("id");
  });
}

export async function deleteProduct(
  kindInput: string,
  id: string | number,
): Promise<ActionResult> {
  return runAsAdmin("catalog", async (supabase) => {
    const kind = kindSchema.parse(kindInput);
    return supabase
      .from(kind)
      .delete()
      .eq("id", idSchema.parse(id))
      .select("id");
  });
}

export async function saveSetting(
  key: SettingKey,
  input: unknown,
): Promise<ActionResult> {
  return runAsAdmin("settings", async (supabase) => {
    const value = settingSchemas[key].parse(input);
    return supabase
      .from("site_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() })
      .select("key");
  });
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
