import { StoreForm } from "@/components/admin/store-form";
import { getAdminSettings } from "@/services/admin-catalog";

const StorePage = async () => (
  <StoreForm initial={(await getAdminSettings()).store} />
);

export default StorePage;
