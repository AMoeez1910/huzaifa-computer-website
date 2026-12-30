import { useRef } from "react";
import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

interface PhotoFieldProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  max: number;
  isUploading: boolean;
  onUpload: (files: File[]) => void;
}

export const PhotoField = ({
  photos,
  onChange,
  max,
  isUploading,
  onUpload,
}: PhotoFieldProps) => {
  const input = useRef<HTMLInputElement>(null);
  const without = (index: number) => photos.filter((_, i) => i !== index);
  const UploadIcon = isUploading ? Loader2 : Upload;

  return (
    <div>
      <ul className="flex flex-wrap gap-3">
        {photos.map((src, index) => (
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
                onClick={() => onChange(without(index))}
              >
                <X />
              </Button>
            </div>
            {photos.length > 1 && index === 0 && (
              <p className="flex h-8 items-center justify-center font-medium">
                Main photo
              </p>
            )}
            {index > 0 && (
              <Button
                type="button"
                variant="link"
                size="sm"
                aria-label={`Make photo ${index + 1} the main photo`}
                disabled={isUploading}
                onClick={() => onChange([src, ...without(index)])}
              >
                Make main
              </Button>
            )}
          </li>
        ))}
        {photos.length < max && (
          <li>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => input.current?.click()}
              className="flex size-32 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <UploadIcon
                className={cn("size-6", { "animate-spin": isUploading })}
                aria-hidden
              />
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
        onChange={(event) => {
          onUpload([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
    </div>
  );
};
