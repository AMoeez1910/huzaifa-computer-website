import Image from "next/image";
import { BRAND_LOGOS } from "@/constants/homepage";

export const BrandRow = () => (
  <div className="border-b bg-card">
    <div className="page-container flex flex-col items-center gap-x-12 gap-y-5 py-7 lg:flex-row">
      <h2 className="text-base tracking-normal">Brands we deal in</h2>
      <ul className="flex flex-1 flex-wrap items-center justify-center gap-x-6 gap-y-4 sm:gap-x-9 lg:justify-between lg:gap-x-6">
        {BRAND_LOGOS.map((brand) => (
          <li key={brand.name}>
            <Image
              src={brand.src}
              alt={brand.name}
              width={brand.width}
              height={brand.height}
            />
          </li>
        ))}
      </ul>
    </div>
  </div>
);
