export const DATA_DIR = process.env.DATA_DIR!;
export const PHOTOS_DIR = process.env.PHOTOS_DIR!;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.huzaifacomputer.pk"
).replace(/\/+$/, "");

export const IS_PRODUCTION =
  process.env.NEXT_PUBLIC_ENVIRONMENT === "Production";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
export const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION;
