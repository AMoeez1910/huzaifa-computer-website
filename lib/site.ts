export const SITE_NAME = "Huzaifa Computer";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.huzaifacomputer.pk"
).replace(/\/+$/, "");

export const IS_PRODUCTION =
  process.env.NEXT_PUBLIC_ENVIRONMENT === "Production";

export function absoluteUrl(path = "/") {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}
