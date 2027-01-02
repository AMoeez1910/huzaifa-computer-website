import { SOCIAL_LINKS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { LOGO_IMAGE, MAP_URL, SITE_NAME } from "@/constants/site";
import type { StoreDetails } from "@/schemas/settings";
import type { CatalogItem } from "@/types/catalog";
import type { PageLink } from "@/types/navigation";
import { getAbsoluteUrl } from "@/utils/url";

const STORE_ID = `${getAbsoluteUrl()}/#store`;
const STORE_REFERENCE = {
  "@id": STORE_ID,
  "@type": "ElectronicsStore",
  name: SITE_NAME,
};

export const getStoreJsonLd = (store: StoreDetails) => ({
  "@context": "https://schema.org",
  "@type": "ElectronicsStore",
  "@id": STORE_ID,
  name: SITE_NAME,
  url: getAbsoluteUrl(),
  logo: getAbsoluteUrl(LOGO_IMAGE),
  image: getAbsoluteUrl(ROUTES.SHARE_IMAGE),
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
});

export const getWebsiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: "Huzaifa Computers",
  url: getAbsoluteUrl(),
});

export const getRepairJsonLd = (description: string) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Printer repair",
  serviceType: "Printer repair",
  description,
  url: getAbsoluteUrl(ROUTES.PRINTER_REPAIR),
  areaServed: { "@type": "City", name: "Lahore" },
  provider: STORE_REFERENCE,
});

export const getProductJsonLd = (item: CatalogItem, description: string) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: item.name,
  description,
  sku: item.id,
  category: item.category,
  ...(item.images.length > 0 && {
    image: item.images.map(getAbsoluteUrl),
  }),
  ...(item.brand && { brand: { "@type": "Brand", name: item.brand } }),
  ...(item.price && {
    offers: {
      "@type": "Offer",
      url: getAbsoluteUrl(item.href),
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
});

export const getBreadcrumbJsonLd = (crumbs: PageLink[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.label,
    item: getAbsoluteUrl(crumb.href),
  })),
});

export const getItemListJsonLd = (items: CatalogItem[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: getAbsoluteUrl(item.href),
    name: item.name,
  })),
});
