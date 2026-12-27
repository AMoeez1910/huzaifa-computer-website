import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import { PriceTag } from "@/components/catalog/price-tag";
import { functionLabel } from "@/lib/catalog-options";
import { cn } from "@/lib/utils";
import type { CatalogItem } from "@/types/catalog";

function specLine(item: CatalogItem) {
  const specs =
    item.kind === "printers"
      ? [item.type, functionLabel(item.function), item.condition]
      : [item.category, item.brand];
  return specs.filter(Boolean).join(", ");
}

export function ProductCard({
  item,
  eager = false,
}: {
  item: CatalogItem;
  /** Load the image straight away, for cards visible without scrolling. */
  eager?: boolean;
}) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/50 has-focus-visible:ring-3 has-focus-visible:ring-ring">
      <div className="relative aspect-4/3 bg-white">
        {item.images[0] ? (
          <Image
            src={item.images[0]}
            alt={item.name}
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw"
            loading={eager ? "eager" : "lazy"}
            className={cn(
              "object-contain p-3",
              item.soldOut && "opacity-45",
            )}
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
      <div className="flex flex-1 flex-col gap-1 border-t p-3 sm:p-4">
        <h3 className="text-sm leading-snug font-semibold tracking-normal sm:text-base">
          <Link href={item.href} className="outline-none after:absolute after:inset-0">
            {item.name}
          </Link>
        </h3>
        <p className="text-xs text-muted-foreground sm:text-sm">
          {specLine(item)}
        </p>
        <div className="mt-auto pt-2">
          <PriceTag price={item.price} />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({
  items,
  className,
}: {
  items: CatalogItem[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item.id}>
          <ProductCard item={item} />
        </li>
      ))}
    </ul>
  );
}
