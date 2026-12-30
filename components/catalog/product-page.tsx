import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PriceTag } from "@/components/catalog/price-tag";
import { ProductGrid } from "@/components/catalog/product-card";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { ViewItemEvent } from "@/components/catalog/view-item-event";
import { ContactLink } from "@/components/contact-link";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { functionLabel } from "@/lib/catalog-options";
import {
  findItem,
  getCartridgesFor,
  getItems,
  getRelatedItems,
} from "@/lib/catalog";
import {
  COLLECTIONS,
  findCollectionFor,
  isWorthIndexing,
} from "@/lib/collections";
import { formatHours, orderMessage, telUrl, whatsappUrl } from "@/lib/contact";
import { RichTextContent, richTextToPlain } from "@/lib/rich-text";
import {
  describeItem,
  itemMetaDescription,
  itemShareImage,
  itemTitle,
  pageMetadata,
  summarise,
} from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { productJsonLd } from "@/lib/structured-data";
import type { CatalogItem, CatalogKind } from "@/types/catalog";

const TEXT_LINK = "font-medium text-primary underline underline-offset-4";
const QUIET_LINK =
  "underline decoration-foreground/30 underline-offset-4 hover:decoration-current";

export async function productMetadata(
  kind: CatalogKind,
  slug: string,
): Promise<Metadata> {
  const item = await findItem(kind, slug);
  if (!item) return { title: "Page not found" };
  return pageMetadata({
    title: itemTitle(item),
    description: itemMetaDescription(item),
    path: item.href,
    image: itemShareImage(item),
  });
}

function getSpecs(item: CatalogItem) {
  const specs: [string, (string | null)[]][] = [
    ["Brand", [item.brand]],
    [item.kind === "printers" ? "Technology" : "Type", [item.category]],
    ["Print color", [item.type]],
    ["Functions", [item.function]],
    ["Used for", item.usage],
    ["Condition", [item.condition]],
  ];
  return specs
    .map(([label, values]) => ({
      label,
      values: values.filter((value) => value !== null),
    }))
    .filter(({ values }) => values.length > 0);
}

/** A detail of the product, linked to the other products that share it. */
function SpecValue({
  value,
  kind,
  items,
}: {
  value: string;
  kind: CatalogKind;
  items: CatalogItem[];
}) {
  const text = functionLabel(value);
  const collection = findCollectionFor(value, kind, items);
  if (!collection) return text;
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className={QUIET_LINK}
    >
      {text}
    </Link>
  );
}

export async function ProductPage({
  kind,
  slug,
}: {
  kind: CatalogKind;
  slug: string;
}) {
  const [item, { store }] = await Promise.all([
    findItem(kind, slug),
    getSettings(),
  ]);
  if (!item) notFound();
  if (item.href !== `/${kind}/${slug}`) permanentRedirect(item.href);

  const [related, items, cartridges] = await Promise.all([
    getRelatedItems(item),
    getItems(kind),
    kind === "printers" ? getCartridgesFor(item) : [],
  ]);
  const { description, ...summaryItem } = item;
  const collection = COLLECTIONS.find(
    (c) =>
      (c.group === "Technology" || c.group === "Accessories") &&
      c.kind === kind &&
      c.matches(item) &&
      isWorthIndexing(items.filter(c.matches)),
  );
  const whatsapp = whatsappUrl(store, orderMessage(item));
  let orderLabel = "Order on WhatsApp";
  let stockLine = "In stock. Message or call to confirm before you visit.";
  if (!item.price) {
    orderLabel = "Ask for the price";
    stockLine = "In stock.";
  }
  if (item.soldOut) {
    orderLabel = "Ask on WhatsApp";
    stockLine = "Sold out. Ask us about similar models.";
  }
  const hasDescription = richTextToPlain(description) !== "";

  return (
    <div className="page-container pt-5 pb-16">
      {/* Search engines report a product without a price as an error. */}
      {item.price && <JsonLd data={productJsonLd(item, describeItem(item))} />}
      <ViewItemEvent item={summaryItem} />
      <Breadcrumbs
        crumbs={[
          kind === "printers"
            ? { label: "Printers", href: "/printers" }
            : { label: "Accessories", href: "/accessories" },
          ...(collection
            ? [
                {
                  label: collection.label,
                  href: `/collections/${collection.slug}`,
                },
              ]
            : []),
          { label: item.name, href: item.href },
        ]}
      />

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div className="min-w-0">
          <ProductGallery images={item.images} name={item.name} />
        </div>

        <div>
          <h1 className="text-3xl leading-tight sm:text-4xl">{item.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <PriceTag price={item.price} size="lg" />
            {!item.soldOut && item.price?.original && (
              <span className="rounded-full bg-sale px-3 py-1 text-sm font-semibold text-white">
                {item.price.percentOff}% off
              </span>
            )}
          </div>
          <p className="mt-3 font-medium">
            {stockLine}
          </p>

          <div className="mt-6 hidden gap-3 sm:flex">
            <Button asChild size="lg" className="h-12 flex-1 text-base">
              <ContactLink
                href={whatsapp}
                channel="whatsapp"
                placement="product"
                item={summaryItem}
              >
                <SiWhatsapp className="size-5" aria-hidden />
                {orderLabel}
              </ContactLink>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 flex-1 text-base"
            >
              <ContactLink
                href={telUrl(store)}
                channel="phone"
                placement="product"
                item={summaryItem}
              >
                <Phone aria-hidden />
                {store.phone}
              </ContactLink>
            </Button>
          </div>
          <p className="mt-4 font-medium">Delivery all over Pakistan</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Or visit us: {store.shop}, {store.city}. Open {formatHours(store)}.
          </p>

          <h2 className="mt-8 text-xl">Specifications</h2>
          <dl className="mt-3 divide-y border-y">
            {getSpecs(item).map(({ label, values }) => (
              <div key={label} className="grid grid-cols-2 gap-4 py-2.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">
                  {values.map((value, index) => (
                    <Fragment key={value}>
                      {index > 0 && ", "}
                      <SpecValue value={value} kind={kind} items={items} />
                    </Fragment>
                  ))}
                </dd>
              </div>
            ))}
            {item.worksWith.length > 0 && (
              <div className="grid grid-cols-2 gap-4 py-2.5">
                <dt className="text-muted-foreground">Works with</dt>
                <dd className="font-medium">
                  <ul className="space-y-1.5">
                    {item.worksWith.map(({ name, href }) => (
                      <li key={href}>
                        <Link href={href} className={QUIET_LINK}>
                          {name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>

          {/* Without a description, "Works with" above already says it all. */}
          {(hasDescription || item.worksWith.length === 0) && (
            <>
              <h2 className="mt-8 mb-3 text-xl">
                About this {kind === "printers" ? "printer" : "product"}
              </h2>
              {hasDescription ? (
                <RichTextContent value={description} />
              ) : (
                <p className="leading-relaxed text-muted-foreground">
                  {summarise(item)}
                </p>
              )}
            </>
          )}
          {kind === "printers" && (
            <p className="mt-6 text-muted-foreground">
              Already have this printer? We can help with{" "}
              <Link href="/accessories" className={TEXT_LINK}>
                toner, ink and paper
              </Link>{" "}
              or a{" "}
              <Link href="/printer-repair" className={TEXT_LINK}>
                repair
              </Link>
              .
            </p>
          )}
        </div>
      </div>

      {cartridges.length > 0 && (
        <section className="mt-16" aria-labelledby="cartridges-heading">
          <h2 id="cartridges-heading" className="text-2xl">
            {item.category === "Inkjet" ? "Ink" : "Toner"} for this printer
          </h2>
          <ProductGrid items={cartridges} className="mt-5" />
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-2xl">
            Similar {kind === "printers" ? "printers" : "products"}
          </h2>
          <ProductGrid items={related} className="mt-5" />
        </section>
      )}

      {/* On phones the order buttons stay within reach of the thumb. */}
      <div className="sticky bottom-0 z-30 -mx-4 mt-10 flex gap-2 border-t bg-card px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
        <Button asChild className="h-12 flex-1 text-base">
          <ContactLink
            href={whatsapp}
            channel="whatsapp"
            placement="product_sticky"
            item={summaryItem}
          >
            <SiWhatsapp className="size-5" aria-hidden />
            {orderLabel}
          </ContactLink>
        </Button>
        <Button asChild variant="outline" className="h-12 px-5">
          <ContactLink
            href={telUrl(store)}
            channel="phone"
            placement="product_sticky"
            item={summaryItem}
          >
            <Phone aria-hidden />
            Call
          </ContactLink>
        </Button>
      </div>
    </div>
  );
}
