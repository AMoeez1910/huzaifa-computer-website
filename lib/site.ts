export const SITE_NAME = "Huzaifa Computer";

/** The shop's own listing on Google Maps. */
export const MAP_URL = "https://www.google.com/maps?cid=15558488049574099678";

/** The shop's own pages. Each one shows the shop's phone number and website. */
export const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61585770926709",
  },
  { label: "Instagram", href: "https://www.instagram.com/huzaifacomputer/" },
  { label: "TikTok", href: "https://www.tiktok.com/@huzaifacomputer" },
];

/** Pages in the main menu, after the printers. */
export const MAIN_LINKS = [
  { label: "Accessories", href: "/accessories" },
  { label: "Repairs", href: "/printer-repair" },
  { label: "Visit us", href: "/#contact" },
];

export const SITE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.huzaifacomputer.pk"
).replace(/\/+$/, "");

/** A photo of ours in the "site" folder of the Supabase bucket. */
export function sitePhoto(file: string) {
  const bucket = encodeURIComponent(process.env.NEXT_PUBLIC_SUPABASE_BUCKET!);
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/site/${file}`;
}

export const IS_PRODUCTION =
  process.env.NEXT_PUBLIC_ENVIRONMENT === "Production";

export function absoluteUrl(path = "/") {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}
