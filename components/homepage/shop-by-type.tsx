import Image from "next/image";
import Link from "next/link";
import { getCollection } from "@/lib/collections";
import { formatPrice } from "@/lib/pricing";
import type { CatalogItem } from "@/types/catalog";

const TILES = [
  {
    slug: "laserjet-printers",
    title: "LaserJet printers",
    image: "/images/hp-hero.webp",
    alt: "HP laser printer on a desk",
  },
  {
    slug: "inkjet-printers",
    title: "Inkjet printers",
    image: "/images/epson-hero.webp",
    alt: "Epson inkjet printer printing a color page",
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
    const prices = items.flatMap((item) => item.price?.amount ?? []);
    return {
      ...tile,
      href: `/collections/${tile.slug}`,
      detail: prices.length
        ? `${items.length} in the shop, from ${formatPrice(Math.min(...prices)).replace(" ", "\u00a0")}`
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
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {tiles.map((tile) => (
        <li key={tile.slug}>
          <Link
            href={tile.href}
            className="flex h-full items-center gap-4 overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/50 sm:block"
          >
            <span className="relative block h-28 w-32 shrink-0 overflow-hidden sm:aspect-4/3 sm:h-auto sm:w-auto">
              <Image
                src={tile.image}
                alt={tile.alt}
                fill
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 130px"
                className="object-cover"
              />
            </span>
            <span className="block py-3 pr-4 sm:p-4">
              <span className="block text-lg font-semibold">{tile.title}</span>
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
