import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { CatalogKind, CatalogRow } from "@/types/catalog";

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
  const { data } = await supabase
    .from(kind)
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return data;
}
