import { ProductCard } from "@/components/catalog/product-card";
import type { CatalogItem } from "@/types/catalog";
import { cn } from "@/utils/cn";

interface ProductGridProps {
  items: CatalogItem[];
  className?: string;
}

export const ProductGrid = ({ items, className }: ProductGridProps) => (
  <ul
    className={cn(
      "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4",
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
