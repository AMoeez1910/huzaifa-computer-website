import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** PostgREST's code for a function that does not exist. */
const FUNCTION_NOT_FOUND = "PGRST202";

/**
 * Whether the current user may use the admin panel. Until the `admins`
 * migration has run there is no list to check, so any signed-in user passes,
 * as before.
 */
export const getAdminUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error) return error.code === FUNCTION_NOT_FOUND ? data.user : null;
  return isAdmin ? data.user : null;
});

export async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return user;
}
