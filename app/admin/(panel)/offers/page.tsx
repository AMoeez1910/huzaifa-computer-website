import { CampaignForm } from "@/components/admin/campaign-form";
import { getAdminSettings } from "@/services/admin-catalog";

const OffersPage = async () => (
  <CampaignForm initial={(await getAdminSettings()).campaign} />
);

export default OffersPage;
