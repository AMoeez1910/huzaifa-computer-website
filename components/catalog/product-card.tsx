import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import { PriceTag } from "@/components/catalog/price-tag";
import type { CatalogItem } from "@/types/catalog";
import { getFunctionLabel } from "@/utils/catalog";
import { cn } from "@/utils/cn";

const getDetails = (item: CatalogItem) => {
  const details =
    item.kind === "printers"
      ? [item.type, getFunctionLabel(item.function ?? ""), item.condition]
      : [item.category, item.brand];
  return details.filter(Boolean).join(", ");
};

interface ProductCardProps {
  item: CatalogItem;
  isEager?: boolean;
}

export const ProductCard = ({ item, isEager = false }: ProductCardProps) => (
  <article className="group relative flex h-full flex-col rounded-xl has-focus-visible:ring-3 has-focus-visible:ring-ring">
    <div className="relative aspect-square rounded-xl bg-muted sm:aspect-4/3">
      {item.images[0] ? (
        <Image
          src={item.images[0]}
          alt={item.name}
          fill
          sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw"
          loading={isEager ? "eager" : "lazy"}
          className={cn("object-contain p-4 mix-blend-multiply sm:p-6", {
            "opacity-45": item.soldOut,
          })}
        />
      ) : (
        <ImageOff
          className="absolute inset-0 m-auto size-8 text-muted-foreground"
          aria-label="No photo yet"
        />
      )}
      {item.soldOut ? (
        <span className="absolute top-3 left-3 rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background">
          Sold out
        </span>
      ) : (
        item.price?.original && (
          <span className="absolute top-3 left-3 rounded-full bg-sale px-2.5 py-1 text-xs font-semibold text-white">
            {item.price.percentOff}% off
          </span>
        )
      )}
    </div>
    <div className="flex flex-1 flex-col gap-1 px-1 pt-3">
      <h3 className="text-sm leading-snug font-semibold tracking-normal sm:text-base">
        <Link
          href={item.href}
          className="underline-offset-4 outline-none group-hover:underline after:absolute after:inset-0"
        >
          {item.name}
        </Link>
      </h3>
      <p className="text-xs text-muted-foreground sm:text-sm">
        {getDetails(item)}
      </p>
      <div className="mt-auto pt-2">
        <PriceTag price={item.price} />
      </div>
    </div>
  </article>
);
