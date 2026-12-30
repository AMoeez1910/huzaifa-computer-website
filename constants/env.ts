export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
export const SUPABASE_BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET!;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.huzaifacomputer.pk"
).replace(/\/+$/, "");

export const IS_PRODUCTION =
  process.env.NEXT_PUBLIC_ENVIRONMENT === "Production";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
export const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION;
