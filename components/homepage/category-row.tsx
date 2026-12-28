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
].map(({ slug, image }) => ({ ...getCollection(slug)!, image }));

export function CategoryRow({ printers }: { printers: CatalogItem[] }) {
  const links = [
    ...CATEGORIES.filter(({ matches }) => printers.some(matches)).map(
      ({ slug, label, image }) => ({
        href: `/collections/${slug}`,
        label,
        image,
      }),
    ),
    { href: "/accessories", label: "Accessories", image: "accessories" },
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
                src={`/images/types/${image}.webp`}
                alt=""
                width={104}
                height={80}
                loading="eager"
                className="h-12 w-auto sm:h-16"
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
