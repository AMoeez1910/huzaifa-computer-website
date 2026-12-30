import type { MetadataRoute } from "next";
import { ROUTES } from "@/constants/routes";
import { getAbsoluteUrl } from "@/utils/url";

const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: ROUTES.HOME, disallow: `${ROUTES.ADMIN}/` },
  sitemap: getAbsoluteUrl(ROUTES.SITEMAP),
});

export default robots;
