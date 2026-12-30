import { StoreForm } from "@/components/admin/store-form";
import { getAdminStore } from "@/lib/admin-catalog";

const StorePage = async () => <StoreForm initial={await getAdminStore()} />;

export default StorePage;
