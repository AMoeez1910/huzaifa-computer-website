import type { StoreDetails } from "@/lib/settings-schema";
import { MAP_URL, SITE_NAME, SOCIAL_LINKS, absoluteUrl } from "@/lib/site";
import type { CatalogItem, CatalogKind } from "@/types/catalog";

const STORE_ID = `${absoluteUrl()}/#store`;
/** Points at the full details that `storeJsonLd` puts on every page. */
const STORE_REFERENCE = {
  "@id": STORE_ID,
  "@type": "ElectronicsStore",
  name: SITE_NAME,
};

export function storeJsonLd(store: StoreDetails) {
  return {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    "@id": STORE_ID,
    name: SITE_NAME,
    url: absoluteUrl(),
    logo: absoluteUrl("/web-app-manifest-512x512.png"),
    image: absoluteUrl("/opengraph-image"),
    telephone: store.phone,
    email: store.email,
    currenciesAccepted: "PKR",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${store.shop}, ${store.street}`,
      addressLocality: store.city,
      addressRegion: "Punjab",
      postalCode: store.postalCode,
      addressCountry: "PK",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 31.5160926,
      longitude: 74.3433854,
    },
    hasMap: MAP_URL,
    sameAs: SOCIAL_LINKS.map(({ href }) => href),
    areaServed: { "@type": "Country", name: "Pakistan" },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: store.openDays,
      opens: store.opensAt,
      closes: store.closesAt,
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "Huzaifa Computers",
    url: absoluteUrl(),
  };
}

export function repairJsonLd(description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Printer repair",
    serviceType: "Printer repair",
    description,
    url: absoluteUrl("/printer-repair"),
    areaServed: { "@type": "City", name: "Lahore" },
    provider: STORE_REFERENCE,
  };
}

export function productJsonLd(item: CatalogItem, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    description,
    sku: item.id,
    category: item.category,
    ...(item.images.length > 0 && { image: item.images }),
    ...(item.brand && { brand: { "@type": "Brand", name: item.brand } }),
    ...(item.price && {
      offers: {
        "@type": "Offer",
        url: absoluteUrl(item.href),
        price: item.price.amount,
        priceCurrency: "PKR",
        availability: item.soldOut
          ? "https://schema.org/SoldOut"
          : "https://schema.org/InStock",
        itemCondition:
          item.condition === "Used"
            ? "https://schema.org/UsedCondition"
            : "https://schema.org/NewCondition",
        seller: STORE_REFERENCE,
      },
    }),
  };
}

export interface Crumb {
  label: string;
  href: string;
}

export const CATALOG_CRUMBS: Record<CatalogKind, Crumb> = {
  printers: { label: "Printers", href: "/printers" },
  accessories: { label: "Accessories", href: "/accessories" },
};

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: absoluteUrl(crumb.href),
    })),
  };
}

export function itemListJsonLd(items: CatalogItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(item.href),
      name: item.name,
    })),
  };
}
