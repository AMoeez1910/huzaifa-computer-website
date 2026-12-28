import Image from "next/image";

// Drawn sizes balance the logos against each other by eye.
const BRANDS = [
  { name: "HP", src: "/svg/hp.svg", width: 48, height: 48 },
  { name: "Epson", src: "/svg/epson.svg", width: 104, height: 26 },
  { name: "Samsung", src: "/svg/samsung.svg", width: 104, height: 28 },
  { name: "Canon", src: "/svg/canon.svg", width: 108, height: 23 },
  { name: "Pantum", src: "/svg/pantum.svg", width: 124, height: 14 },
  { name: "Ricoh", src: "/svg/ricoh.svg", width: 112, height: 21 },
];

export function BrandRow() {
  return (
    <div className="border-b bg-card">
      <div className="page-container flex flex-col items-center gap-x-12 gap-y-5 py-7 lg:flex-row">
        <h2 className="text-base tracking-normal">Brands we deal in</h2>
        <ul className="flex flex-1 flex-wrap items-center justify-center gap-x-6 gap-y-4 sm:gap-x-9 lg:gap-x-6 lg:justify-between">
          {BRANDS.map((brand) => (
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
}
