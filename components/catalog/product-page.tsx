import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PriceTag } from "@/components/catalog/price-tag";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { ProductGrid } from "@/components/catalog/product-grid";
import { ProductSpecs } from "@/components/catalog/product-specs";
import { StockBadge } from "@/components/catalog/stock-badge";
import { ViewItemEvent } from "@/components/catalog/view-item-event";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ContactButton } from "@/components/shared/contact-button";
import { JsonLd } from "@/components/shared/json-ld";
import { CATALOG_LINKS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { TEXT_LINK } from "@/constants/styles";
import {
  findItem,
  getCartridgesFor,
  getItems,
  getRelatedItems,
} from "@/services/catalog";
import { getSettings } from "@/services/settings";
import type { CatalogItem, CatalogKind } from "@/types/catalog";
import { getCollectionLink, getMainCollection } from "@/utils/collections";
import { formatHours, getOrderMessage, getOrderText } from "@/utils/contact";
import { RichTextContent, richTextToPlain } from "@/utils/rich-text";
import { getItemSummary } from "@/utils/seo";
import { getProductJsonLd } from "@/utils/structured-data";

interface ProductSectionProps {
  id: string;
  title: string;
  items: CatalogItem[];
}

const ProductSection = ({ id, title, items }: ProductSectionProps) =>
  items.length > 0 && (
    <section className="mt-16" aria-labelledby={id}>
      <h2 id={id} className="text-2xl">
        {title}
      </h2>
      <ProductGrid items={items} className="mt-5" />
    </section>
  );

interface ProductPageProps {
  kind: CatalogKind;
  slug: string;
}

export const ProductPage = async ({ kind, slug }: ProductPageProps) => {
  const [item, { store }] = await Promise.all([
    findItem(kind, slug),
    getSettings(),
  ]);
  if (!item) notFound();
  if (item.slug !== slug) permanentRedirect(item.href);

  const isPrinter = kind === "printers";
  const [related, items, cartridges] = await Promise.all([
    getRelatedItems(item),
    getItems(kind),
    isPrinter ? getCartridgesFor(item) : [],
  ]);
  const { description, ...summaryItem } = item;
  const plainDescription = richTextToPlain(description);
  const collection = getMainCollection(item, items);
  const orderText = getOrderText(item);
  const contact = { store, item: summaryItem };
  const orderButton = {
    ...contact,
    channel: "whatsapp",
    message: getOrderMessage(item),
    size: "xl",
    className: "flex-1 px-3",
    children: orderText.button,
  } as const;

  return (
    <div className="page-container pt-5 pb-16">
      {item.price && (
        <JsonLd
          data={getProductJsonLd(
            item,
            plainDescription || getItemSummary(item),
          )}
        />
      )}
      <ViewItemEvent item={summaryItem} />
      <Breadcrumbs
        crumbs={[
          CATALOG_LINKS[kind],
          ...(collection ? [getCollectionLink(collection)] : []),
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
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <StockBadge soldOut={item.soldOut} className="text-sm" />
            {orderText.note && <p>{orderText.note}</p>}
          </div>

          <div className="mt-6 hidden gap-3 sm:flex">
            <ContactButton {...orderButton} placement="product" />
            <ContactButton
              {...contact}
              channel="phone"
              placement="product"
              size="xl"
              variant="outline"
              className="flex-1 px-3"
            >
              {store.phone}
            </ContactButton>
          </div>
          <p className="mt-4 font-medium">Delivery all over Pakistan</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Or visit us: {store.shop}, {store.city}. Open {formatHours(store)}.
          </p>

          <h2 className="mt-8 text-xl">Specifications</h2>
          <ProductSpecs item={item} items={items} />

          {(plainDescription || item.worksWith.length === 0) && (
            <>
              <h2 className="mt-8 mb-3 text-xl">
                About this {isPrinter ? "printer" : "product"}
              </h2>
              {plainDescription ? (
                <RichTextContent value={description} />
              ) : (
                <p className="leading-relaxed text-muted-foreground">
                  {getItemSummary(item)}
                </p>
              )}
            </>
          )}
          {isPrinter && (
            <p className="mt-6 text-muted-foreground">
              Already have this printer? We can help with{" "}
              <Link href={ROUTES.ACCESSORIES} className={TEXT_LINK}>
                toner, ink and paper
              </Link>{" "}
              or a{" "}
              <Link href={ROUTES.PRINTER_REPAIR} className={TEXT_LINK}>
                repair
              </Link>
              .
            </p>
          )}
        </div>
      </div>

      <ProductSection
        id="cartridges-heading"
        title={`${item.category === "Inkjet" ? "Ink" : "Toner"} for this printer`}
        items={cartridges}
      />
      <ProductSection
        id="related-heading"
        title={`Similar ${isPrinter ? "printers" : "products"}`}
        items={related}
      />

      <div className="sticky bottom-0 z-30 -mx-4 mt-10 flex gap-2 border-t bg-card px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
        <ContactButton {...orderButton} placement="product_sticky" />
        <ContactButton
          {...contact}
          channel="phone"
          placement="product_sticky"
          size="xl"
          variant="outline"
          className="px-3"
        >
          Call
        </ContactButton>
      </div>
    </div>
  );
};
