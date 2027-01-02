import { ROUTES } from "@/constants/routes";
import type { CatalogKind } from "@/types/catalog";
import type { PageLink } from "@/types/navigation";

export const CATALOG_LINKS: Record<CatalogKind, PageLink> = {
  printers: { label: "Printers", href: ROUTES.PRINTERS },
  accessories: { label: "Accessories", href: ROUTES.ACCESSORIES },
};

export const HEADER_LINKS: PageLink[] = [
  CATALOG_LINKS.accessories,
  { label: "Repairs", href: ROUTES.PRINTER_REPAIR },
  { label: "Visit us", href: ROUTES.CONTACT },
];

const ALL_PRINTERS: PageLink = {
  label: "All printers",
  href: ROUTES.PRINTERS,
};

export const MOBILE_LINKS: PageLink[] = [ALL_PRINTERS, ...HEADER_LINKS];

export const FOOTER_LINKS: PageLink[] = [
  ALL_PRINTERS,
  CATALOG_LINKS.accessories,
  { label: "Printer repair", href: ROUTES.PRINTER_REPAIR },
  { label: "Privacy", href: ROUTES.PRIVACY },
];

export const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61585770926709",
  },
  { label: "Instagram", href: "https://www.instagram.com/huzaifacomputer/" },
  { label: "TikTok", href: "https://www.tiktok.com/@huzaifacomputer" },
] as const satisfies PageLink[];

export const ADMIN_LINKS: PageLink[] = [
  { label: "Products", href: ROUTES.ADMIN_PRODUCTS },
  { label: "Offers", href: ROUTES.ADMIN_OFFERS },
  { label: "Store details", href: ROUTES.ADMIN_STORE },
];
