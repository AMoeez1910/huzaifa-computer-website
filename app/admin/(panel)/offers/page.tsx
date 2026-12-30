import { CampaignForm } from "@/components/admin/campaign-form";
import { getAdminCampaign } from "@/lib/admin-catalog";

const OffersPage = async () => (
  <CampaignForm initial={await getAdminCampaign()} />
);

export default OffersPage;
