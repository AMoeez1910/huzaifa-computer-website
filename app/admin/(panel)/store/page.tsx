import { StoreForm } from "@/components/admin/store-form";
import { getAdminStore } from "@/lib/admin-catalog";

export default async function StorePage() {
  return <StoreForm initial={await getAdminStore()} />;
}
