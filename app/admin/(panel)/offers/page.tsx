import { CampaignForm } from "@/components/admin/campaign-form";
import { getAdminCampaign } from "@/lib/admin-catalog";

export default async function OffersPage() {
  return <CampaignForm initial={await getAdminCampaign()} />;
}
