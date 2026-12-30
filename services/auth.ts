import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { createClient } from "@/lib/supabase/server";

export const getAdminUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  const { data: isAdmin } = await supabase.rpc("is_admin");
  return isAdmin ? data.user : null;
});

export const requireAdmin = async () => {
  if (!(await getAdminUser())) redirect(ROUTES.ADMIN_LOGIN);
};
