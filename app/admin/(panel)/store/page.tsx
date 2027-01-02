import { StoreForm } from "@/components/admin/store-form";
import { getSettings } from "@/services/settings";

const StorePage = async () => (
  <StoreForm initial={(await getSettings()).store} />
);

export default StorePage;
