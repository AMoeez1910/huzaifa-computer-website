import { shrinkImage } from "@/lib/shrink-image";
import { createClient } from "@/lib/supabase/client";

const BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET!;

const ONE_YEAR = "31536000";

export const uploadProductImage = async (file: File) => {
  const { blob, isSmall } = await shrinkImage(file);
  const path = `products/${crypto.randomUUID()}.jpg`;

  const bucket = createClient().storage.from(BUCKET);
  const { data, error } = await bucket.upload(path, blob, {
    cacheControl: ONE_YEAR,
    contentType: blob.type,
  });
  if (error) {
    console.error(error);
    throw new Error("A photo did not upload. Try adding it again.");
  }
  return { url: bucket.getPublicUrl(data.path).data.publicUrl, isSmall };
};
