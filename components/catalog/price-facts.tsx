import Link from "next/link";
import { formatPrice, priceFacts } from "@/lib/pricing";
import type { CatalogItem } from "@/types/catalog";

/** A short price summary under a list, so nobody has to scan every card. */
export function PriceFacts({
  title,
  items,
}: {
  title: string;
  items: CatalogItem[];
}) {
  const facts = priceFacts(items);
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
              <Link
                href={item.href}
                className="underline decoration-foreground/30 underline-offset-4 hover:decoration-current"
              >
                {item.name}
              </Link>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
