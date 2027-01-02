import type { Campaign } from "@/schemas/settings";
import type {
  CatalogItem,
  CatalogKind,
  CatalogRow,
  Price,
} from "@/types/catalog";

const pkr = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

export const formatPrice = (amount: number) => `PKR ${pkr.format(amount)}`;

export const getStockSummary = (items: CatalogItem[]) => {
  const inStock = items.filter((item) => !item.soldOut);
  if (inStock.length === 0) return "";
  const prices = inStock.flatMap((item) => item.price?.amount ?? []);
  const from = prices.length
    ? `, from ${formatPrice(Math.min(...prices))}`
    : "";
  return `${inStock.length} in stock${from}.`;
};

interface PriceFact {
  label: string;
  count?: number;
  item: CatalogItem;
  price: number;
}

export const getPriceFacts = (items: CatalogItem[]): PriceFact[] => {
  const priced = items
    .flatMap((item) =>
      item.soldOut || !item.price ? [] : { item, price: item.price.amount },
    )
    .sort((a, b) => a.price - b.price);
  if (priced.length < 2) return [];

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
};

const checkIsInCampaign = (
  campaign: Campaign,
  kind: CatalogKind,
  brand: CatalogRow["brand"],
) => {
  const kindMatches =
    campaign.appliesTo === "all" || campaign.appliesTo === kind;
  const brandMatches = !campaign.brand || campaign.brand === brand;
  return kindMatches && brandMatches;
};

export const getPrice = (
  row: Pick<CatalogRow, "price" | "discount" | "brand">,
  kind: CatalogKind,
  liveCampaign: Campaign | null,
): Price | null => {
  if (!row.price || row.price <= 0) return null;

  const campaignPercent =
    liveCampaign && checkIsInCampaign(liveCampaign, kind, row.brand)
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
};
