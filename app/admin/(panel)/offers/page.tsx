import { CampaignForm } from "@/components/admin/campaign-form";
import { getSettings } from "@/services/settings";

const OffersPage = async () => (
  <CampaignForm initial={(await getSettings()).campaign} />
);

export default OffersPage;
