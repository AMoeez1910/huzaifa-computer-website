import { SHARE_IMAGE_SIZE, SITE_NAME } from "@/constants/site";
import { drawSiteShareImage } from "@/utils/share-image";

export const alt = `${SITE_NAME}, new and used printers`;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";
export default drawSiteShareImage;
