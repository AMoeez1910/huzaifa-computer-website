import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

interface StockBadgeProps {
  soldOut: boolean;
  className?: string;
}

export const StockBadge = ({ soldOut, className }: StockBadgeProps) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
      soldOut ? "bg-foreground text-background" : "bg-stock-soft text-stock",
      className,
    )}
  >
    {!soldOut && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
    {soldOut ? "Out of stock" : "In stock"}
  </span>
);
