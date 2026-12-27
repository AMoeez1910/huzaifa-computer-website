import type { Campaign } from "@/lib/settings-schema";
import type { CatalogKind, CatalogRow, Price } from "@/types/catalog";

const pkr = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

export function formatPrice(amount: number) {
  return `PKR ${pkr.format(amount)}`;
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
