import { SITE_URL, SUPABASE_BUCKET, SUPABASE_URL } from "@/constants/env";
import { ROUTES } from "@/constants/routes";

export const getAbsoluteUrl = (path: string = ROUTES.HOME) =>
  path === ROUTES.HOME ? SITE_URL : `${SITE_URL}${path}`;

export const getSitePhotoUrl = (file: string) =>
  `${SUPABASE_URL}/storage/v1/object/public/${encodeURIComponent(SUPABASE_BUCKET)}/site/${file}`;
