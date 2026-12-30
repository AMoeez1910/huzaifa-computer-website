"use client";

import { useRef } from "react";
import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SMALL_PHOTO } from "@/lib/shrink-image";
import { uploadProductImage } from "@/lib/supabase/storage";

/** One list of photos. The first is the one shown in product lists. */
export function ImageUpload({
  images,
  onChange,
  max,
  isUploading,
  onUploadingChange,
}: {
  images: string[];
  onChange: (images: string[]) => void;
  max: number;
  /** Kept by the form, which must not save or change photos meanwhile. */
  isUploading: boolean;
  onUploadingChange: (isUploading: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  async function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])].slice(0, max - images.length);
    event.target.value = "";
    if (files.length === 0) return;

    onUploadingChange(true);
    const results = await Promise.allSettled(files.map(uploadProductImage));
    onUploadingChange(false);

    const uploaded = results.flatMap((r) =>
      r.status === "fulfilled" ? r.value : [],
    );
    if (uploaded.length) {
      onChange([...images, ...uploaded.map(({ url }) => url)]);
    }
    for (const result of results) {
      if (result.status === "rejected") toast.error(result.reason.message);
    }
    if (uploaded.some(({ isSmall }) => isSmall)) {
      toast.warning(
        `A photo is under ${SMALL_PHOTO} pixels wide and may look blurry.`,
      );
    }
  }

  return (
    <div>
      <ul className="flex flex-wrap gap-3">
        {images.map((src, index) => (
          <li key={src} className="w-32 text-center text-sm">
            <div className="relative size-32 overflow-hidden rounded-lg border bg-white">
              <Image
                src={src}
                alt={`Photo ${index + 1}`}
                fill
                sizes="128px"
                className="object-contain p-1"
              />
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={`Remove photo ${index + 1}`}
                className="absolute top-1.5 right-1.5"
                disabled={isUploading}
                onClick={() => onChange(images.filter((_, i) => i !== index))}
              >
                <X />
              </Button>
            </div>
            {images.length > 1 &&
              (index === 0 ? (
                <p className="flex h-8 items-center justify-center font-medium">
                  Main photo
                </p>
              ) : (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  aria-label={`Make photo ${index + 1} the main photo`}
                  disabled={isUploading}
                  onClick={() =>
                    onChange([src, ...images.filter((_, i) => i !== index)])
                  }
                >
                  Make main
                </Button>
              ))}
          </li>
        ))}
        {images.length < max && (
          <li>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => input.current?.click()}
              className="flex size-32 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {isUploading ? (
                <Loader2 className="size-6 animate-spin" aria-hidden />
              ) : (
                <Upload className="size-6" aria-hidden />
              )}
              {isUploading ? "Uploading…" : "Add photos"}
            </button>
          </li>
        )}
      </ul>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        aria-label="Photos"
        className="hidden"
        onChange={handleFiles}
      />
    </div>
  );
}
