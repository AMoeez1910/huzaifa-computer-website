import Link from "next/link";
import { QUIET_LINK } from "@/constants/styles";
import type { CatalogItem } from "@/types/catalog";
import { formatPrice, getPriceFacts } from "@/utils/pricing";

interface PriceFactsProps {
  title: string;
  items: CatalogItem[];
}

export const PriceFacts = ({ title, items }: PriceFactsProps) => {
  const facts = getPriceFacts(items);
  if (facts.length === 0) return null;

  return (
    <section className="mt-16" aria-labelledby="prices-heading">
      <h2 id="prices-heading" className="text-xl">
        {title}
      </h2>
      <dl className="mt-4 max-w-3xl divide-y border-y">
        {facts.map(({ label, count, item, price }) => (
          <div
            key={label}
            className="grid gap-1 py-3 sm:grid-cols-[1fr_2fr] sm:gap-4"
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd>
              <span className="font-medium">
                {count && count > 1 ? `${count} models, from ` : ""}
                {formatPrice(price)}
              </span>
              {", "}
              <Link href={item.href} className={QUIET_LINK}>
                {item.name}
              </Link>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
