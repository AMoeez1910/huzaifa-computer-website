import type { Campaign } from "@/lib/settings-schema";
import type {
  CatalogItem,
  CatalogKind,
  CatalogRow,
  Price,
} from "@/types/catalog";

const pkr = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

export function formatPrice(amount: number) {
  return `PKR ${pkr.format(amount)}`;
}

/** What customers pay for the cheapest item that can be bought today. */
export function lowestPrice(items: CatalogItem[]) {
  const prices = items.flatMap((item) =>
    item.soldOut ? [] : (item.price?.amount ?? []),
  );
  return prices.length ? Math.min(...prices) : null;
}

/** "22 in stock, from PKR 28,000." Empty when nothing is in stock. */
export function stockSummary(items: CatalogItem[]) {
  const inStock = items.filter((item) => !item.soldOut).length;
  if (inStock === 0) return "";
  const from = lowestPrice(items);
  return `${inStock} in stock${from ? `, from ${formatPrice(from)}` : ""}.`;
}

export interface PriceFact {
  label: string;
  /** How many models this covers, when that is worth saying. */
  count?: number;
  item: CatalogItem;
  price: number;
}

/**
 * The prices people ask about first, worked out from what can be bought today.
 * Empty when there are too few prices to compare.
 */
export function priceFacts(items: CatalogItem[]): PriceFact[] {
  const priced = items
    .flatMap((item) =>
      item.soldOut || !item.price ? [] : { item, price: item.price.amount },
    )
    .sort((a, b) => a.price - b.price);
  if (priced.length < 2) return [];

  // A group that covers the whole list would only repeat the lowest price.
  const groups = [
    {
      label: "Print, scan and copy (3 in 1)",
      field: "function",
      value: "All-in-One",
    },
    { label: "Color", field: "type", value: "Color" },
    { label: "New", field: "condition", value: "New" },
  ] as const;
  return [
    { label: "Lowest price", ...priced[0] },
    { label: "Highest price", ...priced[priced.length - 1] },
    ...groups.flatMap(({ label, field, value }) => {
      const matching = priced.filter(({ item }) => item[field] === value);
      return matching.length > 0 && matching.length < priced.length
        ? { label, count: matching.length, ...matching[0] }
        : [];
    }),
  ];
}

function campaignCovers(
  campaign: Campaign,
  kind: CatalogKind,
  brand: string | null,
) {
  const kindMatches =
    campaign.appliesTo === "all" || campaign.appliesTo === kind;
  const brandMatches = !campaign.brand || campaign.brand === brand;
  return kindMatches && brandMatches;
}

/**
 * Works out what a customer pays. A product's own discount and a running
 * campaign never stack: the customer gets whichever is larger.
 */
export function getPrice(
  row: Pick<CatalogRow, "price" | "discount" | "brand">,
  kind: CatalogKind,
  liveCampaign: Campaign | null,
): Price | null {
  if (!row.price || row.price <= 0) return null;

  const campaignPercent =
    liveCampaign && campaignCovers(liveCampaign, kind, row.brand)
      ? liveCampaign.discountPercent
      : 0;
  const percentOff = Math.max(row.discount ?? 0, campaignPercent);

  if (percentOff <= 0) {
    return { amount: row.price, original: null, percentOff: 0 };
  }
  return {
    amount: Math.round(row.price * (1 - percentOff / 100)),
    original: row.price,
    percentOff,
  };
}
