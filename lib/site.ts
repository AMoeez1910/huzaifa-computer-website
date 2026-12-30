export const SITE_NAME = "Huzaifa Computer";

export const MAP_URL = "https://www.google.com/maps?cid=15558488049574099678";

export const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61585770926709",
  },
  { label: "Instagram", href: "https://www.instagram.com/huzaifacomputer/" },
  { label: "TikTok", href: "https://www.tiktok.com/@huzaifacomputer" },
];

export const MAIN_LINKS = [
  { label: "Accessories", href: "/accessories" },
  { label: "Repairs", href: "/printer-repair" },
  { label: "Visit us", href: "/#contact" },
];

export const SITE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.huzaifacomputer.pk"
).replace(/\/+$/, "");

export function sitePhoto(file: string) {
  const bucket = encodeURIComponent(process.env.NEXT_PUBLIC_SUPABASE_BUCKET!);
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/site/${file}`;
}

export const IS_PRODUCTION =
  process.env.NEXT_PUBLIC_ENVIRONMENT === "Production";

export function absoluteUrl(path = "/") {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}
