import { CampaignForm } from "@/components/admin/campaign-form";
import { getAdminCampaign } from "@/services/admin-catalog";

const OffersPage = async () => (
  <CampaignForm initial={await getAdminCampaign()} />
);

export default OffersPage;
