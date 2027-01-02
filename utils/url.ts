import { SITE_URL } from "@/constants/env";
import { ROUTES } from "@/constants/routes";

export const getAbsoluteUrl = (path: string = ROUTES.HOME) =>
  path === ROUTES.HOME ? SITE_URL : `${SITE_URL}${path}`;
