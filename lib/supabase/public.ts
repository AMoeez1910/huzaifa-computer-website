import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/constants/env";

export type CacheTag = "catalog" | "settings";

const REVALIDATE_SECONDS = 300;

export const createPublicClient = (tag: CacheTag) =>
  createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          next: { revalidate: REVALIDATE_SECONDS, tags: [tag] },
        }),
    },
  });
