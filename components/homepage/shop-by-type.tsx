import Image from "next/image";
import Link from "next/link";
import { getCollection } from "@/lib/collections";
import { formatPrice, lowestPrice } from "@/lib/pricing";
import type { CatalogItem } from "@/types/catalog";

const TILES = [
  {
    slug: "laserjet-printers",
    title: "LaserJet printers",
    image: "/images/hp-hero.webp",
    alt: "HP laser printer on a desk",
  },
  {
    slug: "color-printers",
    title: "Color printers",
    image: "/images/epson-hero.webp",
    alt: "Epson printer printing a color page",
  },
  {
    slug: "all-in-one-printers",
    title: "All-in-one printers",
    image: "/images/all-products.webp",
    alt: "HP all-in-one printer beside boxes of toner",
  },
];

export function ShopByType({ printers }: { printers: CatalogItem[] }) {
  const tiles = TILES.map((tile) => {
    const items = printers.filter(getCollection(tile.slug)!.matches);
    const from = lowestPrice(items);
    return {
      ...tile,
      href: `/collections/${tile.slug}`,
      detail: from
        ? `${items.length} in the shop, from ${formatPrice(from).replace(" ", "\u00a0")}`
        : "Ask us what is available",
    };
  });
  tiles.push({
    slug: "accessories",
    title: "Toner, ink and paper",
    image: "/images/toner-refil-1.webp",
    alt: "Four color toner cartridges",
    href: "/accessories",
    detail: "Tell us your printer model",
  });

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
      {tiles.map((tile) => (
        <li key={tile.slug}>
          <Link
            href={tile.href}
            className="block h-full overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/50"
          >
            <span className="relative block aspect-4/3">
              <Image
                src={tile.image}
                alt={tile.alt}
                fill
                sizes="(min-width: 1024px) 300px, 50vw"
                className="object-cover object-right"
              />
            </span>
            <span className="block p-3 sm:p-4">
              <span className="block font-semibold sm:text-lg">
                {tile.title}
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {tile.detail}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
