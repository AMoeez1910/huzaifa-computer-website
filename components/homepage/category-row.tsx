import Image from "next/image";
import Link from "next/link";
import { CATEGORY_IMAGES } from "@/constants/homepage";
import { CATALOG_LINKS } from "@/constants/navigation";
import type { CatalogItem } from "@/types/catalog";
import { getCollection, getCollectionLink } from "@/utils/collections";

const TONER = getCollection("toner-cartridges")!;

const CATEGORIES = CATEGORY_IMAGES.map(({ slug, image }) => ({
  ...getCollection(slug)!,
  image,
}));

const getAccessoryLink = (accessories: CatalogItem[]) => {
  const toner = accessories.find(
    (item) => TONER.matches(item) && !item.soldOut && item.images.length > 0,
  );
  return toner
    ? { ...getCollectionLink(TONER), label: "Toner", image: toner.images[0] }
    : {
        ...CATALOG_LINKS.accessories,
        image: "/images/types/accessories.webp",
      };
};

interface CategoryRowProps {
  printers: CatalogItem[];
  accessories: CatalogItem[];
}

export const CategoryRow = ({ printers, accessories }: CategoryRowProps) => {
  const links = [
    ...CATEGORIES.filter(({ matches }) => printers.some(matches)).map(
      (category) => ({
        ...getCollectionLink(category),
        image: category.image,
      }),
    ),
    getAccessoryLink(accessories),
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
};
