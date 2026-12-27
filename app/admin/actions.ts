"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdminUser } from "@/lib/auth/require-admin";
import {
  productPatchSchema,
  productSchemas,
  type ProductPatch,
} from "@/lib/product-schema";
import { settingSchemas, type SettingKey } from "@/lib/settings-schema";
import { CACHE_TAGS } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { CATALOG_KINDS } from "@/types/catalog";

export type ActionResult = { ok: true } | { ok: false; message: string };

const kindSchema = z.enum(CATALOG_KINDS);
const idSchema = z.union([z.string().min(1), z.number()]);

class ActionError extends Error {}

/**
 * Runs a change as a signed-in admin, refreshes the storefront, and turns
 * failures into a message the admin can act on.
 */
async function runAsAdmin(
  tag: keyof typeof CACHE_TAGS,
  change: (
    supabase: Awaited<ReturnType<typeof createClient>>,
  ) => Promise<void>,
): Promise<ActionResult> {
  if (!(await getAdminUser())) {
    return { ok: false, message: "You are signed out. Sign in and try again." };
  }
  try {
    await change(await createClient());
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { ok: false, message: error.issues[0].message };
    }
    if (error instanceof ActionError) {
      return { ok: false, message: error.message };
    }
    console.error(error);
    return { ok: false, message: "Something went wrong. Nothing was saved." };
  }
  updateTag(CACHE_TAGS[tag]);
  return { ok: true };
}

/**
 * Row-level security hides rows instead of failing, so a write that touched
 * fewer rows than expected was refused.
 */
function assertSaved(
  result: { data: unknown[] | null; error: { message: string } | null },
  expected: number,
) {
  if (result.error) throw new ActionError(result.error.message);
  if ((result.data?.length ?? 0) < expected) {
    throw new ActionError("Your account is not allowed to make this change.");
  }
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
    const result =
      id === null
        ? await table.insert(values).select("id")
        : await table.update(values).eq("id", idSchema.parse(id)).select("id");
    assertSaved(result, 1);
  });
}

export async function updateProducts(
  kindInput: string,
  ids: (string | number)[],
  patch: ProductPatch,
): Promise<ActionResult> {
  return runAsAdmin("catalog", async (supabase) => {
    const kind = kindSchema.parse(kindInput);
    const targets = z.array(idSchema).min(1).parse(ids);
    const result = await supabase
      .from(kind)
      .update(productPatchSchema.parse(patch))
      .in("id", targets)
      .select("id");
    assertSaved(result, targets.length);
  });
}

export async function deleteProduct(
  kindInput: string,
  id: string | number,
): Promise<ActionResult> {
  return runAsAdmin("catalog", async (supabase) => {
    const kind = kindSchema.parse(kindInput);
    const result = await supabase
      .from(kind)
      .delete()
      .eq("id", idSchema.parse(id))
      .select("id");
    assertSaved(result, 1);
  });
}

export async function saveSetting(
  key: SettingKey,
  input: unknown,
): Promise<ActionResult> {
  return runAsAdmin("settings", async (supabase) => {
    const value = settingSchemas[key].parse(input);
    const { data, error } = await supabase
      .from("site_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() })
      .select("key");
    if (error?.code === "PGRST205") {
      throw new ActionError(
        "The settings table does not exist yet. Run the migration in supabase/migrations first.",
      );
    }
    assertSaved({ data, error }, 1);
  });
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
