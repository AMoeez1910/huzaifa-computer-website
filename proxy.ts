import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export function proxy(request: NextRequest) {
  return updateSession(request);
}

// Only the admin panel has sessions. Public pages skip this and stay cacheable.
export const config = { matcher: ["/admin/:path*"] };
