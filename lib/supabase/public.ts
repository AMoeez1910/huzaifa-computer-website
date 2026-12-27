import "server-only";
import { createClient } from "@supabase/supabase-js";

export const CACHE_TAGS = { catalog: "catalog", settings: "settings" } as const;

/** How long the storefront may show data edited outside the admin panel. */
const REVALIDATE_SECONDS = 300;

/**
 * Anonymous, cookie-free client for storefront reads. Responses go through the
 * Next.js data cache; admin actions expire them by tag.
 */
export function createPublicClient(tag: keyof typeof CACHE_TAGS) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            next: { revalidate: REVALIDATE_SECONDS, tags: [CACHE_TAGS[tag]] },
          }),
      },
    },
  );
}
