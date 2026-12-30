import type { Price } from "@/types/catalog";
import { cn } from "@/utils/cn";
import { formatPrice } from "@/utils/pricing";

interface PriceTagProps {
  price: Price | null;
  size?: "sm" | "lg";
}

export const PriceTag = ({ price, size = "sm" }: PriceTagProps) => {
  const isLarge = size === "lg";
  if (!price) {
    return (
      <p className={cn("font-medium", isLarge ? "text-xl" : "text-base")}>
        {isLarge ? "Message us for the price" : "Ask for price"}
      </p>
    );
  }
  return (
    <p className="flex flex-wrap items-baseline gap-x-2.5">
      <span
        className={cn(
          "font-semibold tabular-nums",
          isLarge ? "text-3xl sm:text-4xl" : "text-lg",
          { "text-sale": price.original },
        )}
      >
        {price.original && <span className="sr-only">Now </span>}
        {formatPrice(price.amount)}
      </span>
      {price.original && (
        <s
          className={cn(
            "text-muted-foreground tabular-nums",
            isLarge ? "text-lg" : "text-sm",
          )}
        >
          <span className="sr-only">Was </span>
          {formatPrice(price.original)}
        </s>
      )}
    </p>
  );
};
