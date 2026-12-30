"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export const ProductGallery = ({ images, name }: ProductGalleryProps) => {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelected(embla.selectedScrollSnap());
    embla.on("select", onSelect);
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla]);

  if (images.length === 0) {
    return (
      <div className="grid aspect-4/3 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <span className="flex flex-col items-center gap-2">
          <ImageOff className="size-8" aria-hidden />
          No photo yet
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <div ref={emblaRef} className="overflow-hidden rounded-2xl">
          <div className="flex">
            {images.map((src, index) => (
              <div
                key={src}
                className="relative aspect-4/3 min-w-0 flex-[0_0_100%] bg-muted"
              >
                <Image
                  src={src}
                  alt={index === 0 ? name : `${name}, photo ${index + 1}`}
                  fill
                  sizes="(min-width: 1024px) 600px, 100vw"
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  className="object-contain p-4 mix-blend-multiply sm:p-8"
                />
              </div>
            ))}
          </div>
        </div>
        {images.length > 1 && (
          <div className="absolute right-3 bottom-3 flex gap-2">
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="Previous photo"
              onClick={() => embla?.scrollPrev()}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="Next photo"
              onClick={() => embla?.scrollNext()}
            >
              <ChevronRight />
            </Button>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul className="flex flex-wrap gap-2">
          {images.map((src, index) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => embla?.scrollTo(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-current={selected === index}
                className={cn(
                  "relative block size-16 overflow-hidden rounded-lg border-2 bg-muted sm:size-20",
                  selected === index ? "border-primary" : "border-transparent",
                )}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-contain p-1 mix-blend-multiply"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
