import { useState } from "react";
import { toast } from "sonner";
import { uploadPhoto } from "@/app/admin/actions";
import { shrinkImage, SMALL_PHOTO } from "@/utils/shrink-image";

interface UsePhotoUploadParams {
  photos: string[];
  onChange: (photos: string[]) => void;
  max: number;
}

const sendPhoto = async (file: File) => {
  const { blob, isSmall } = await shrinkImage(file);
  const form = new FormData();
  form.set("photo", blob);
  const url = await uploadPhoto(form).catch(() => null);
  if (!url) throw new Error("A photo did not upload. Try adding it again.");
  return { url, isSmall };
};

export const usePhotoUpload = ({
  photos,
  onChange,
  max,
}: UsePhotoUploadParams) => {
  const [isUploading, setIsUploading] = useState(false);

  const upload = async (chosen: File[]) => {
    const files = chosen.slice(0, max - photos.length);
    if (files.length === 0) return;

    setIsUploading(true);
    const results = await Promise.allSettled(files.map(sendPhoto));
    setIsUploading(false);

    const uploaded = results.flatMap((result) =>
      result.status === "fulfilled" ? result.value : [],
    );
    if (uploaded.length > 0) {
      onChange([...photos, ...uploaded.map(({ url }) => url)]);
    }
    for (const result of results) {
      if (result.status === "rejected") toast.error(result.reason.message);
    }
    if (uploaded.some(({ isSmall }) => isSmall)) {
      toast.warning(
        `A photo is under ${SMALL_PHOTO} pixels wide and may look blurry.`,
      );
    }
  };

  return { isUploading, upload };
};
