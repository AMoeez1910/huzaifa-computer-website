import { CampaignForm } from "@/components/admin/campaign-form";
import { getSettings } from "@/lib/settings";

export default async function OffersPage() {
  const { campaign } = await getSettings();
  return <CampaignForm initial={campaign} />;
}
