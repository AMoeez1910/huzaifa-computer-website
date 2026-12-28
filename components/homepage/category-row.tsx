import Image from "next/image";
import Link from "next/link";
import { getCollection } from "@/lib/collections";
import type { CatalogItem } from "@/types/catalog";

const CATEGORIES = [
  { slug: "laserjet-printers", image: "laserjet" },
  { slug: "color-printers", image: "color" },
  { slug: "all-in-one-printers", image: "all-in-one" },
  { slug: "wireless-printers", image: "wi-fi" },
  { slug: "home-printers", image: "home" },
  { slug: "office-printers", image: "business" },
  { slug: "printers-under-25000", image: "under-25000" },
].map(({ slug, image }) => ({
  ...getCollection(slug)!,
  image: `/images/types/${image}.webp`,
}));

const TONER = getCollection("toner-cartridges")!;

export function CategoryRow({
  printers,
  accessories,
}: {
  printers: CatalogItem[];
  accessories: CatalogItem[];
}) {
  const toner = accessories.find(
    (item) => TONER.matches(item) && !item.soldOut && item.images.length > 0,
  );
  const links = [
    ...CATEGORIES.filter(({ matches }) => printers.some(matches)).map(
      ({ slug, label, image }) => ({
        href: `/collections/${slug}`,
        label,
        image,
      }),
    ),
    // Toner takes the last place as soon as the shop lists some.
    toner
      ? {
          href: `/collections/${TONER.slug}`,
          label: "Toner",
          image: toner.images[0],
        }
      : {
          href: "/accessories",
          label: "Accessories",
          image: "/images/types/accessories.webp",
        },
  ];

  return (
    <nav aria-label="Shop by type" className="border-b">
      <ul className="page-container grid grid-cols-4 gap-x-2 gap-y-4 py-5 lg:flex lg:justify-between">
        {links.map(({ href, label, image }) => (
          <li key={href}>
            <Link
              href={href}
              className="group flex flex-col items-center gap-2 text-center text-xs font-medium sm:text-sm"
            >
              <Image
                src={image}
                alt=""
                width={104}
                height={80}
                loading="eager"
                className="h-12 w-16 object-contain sm:h-16 sm:w-21"
              />
              <span className="underline-offset-4 group-hover:underline">
                {label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
