import { StoreForm } from "@/components/admin/store-form";
import { getSettings } from "@/lib/settings";

export default async function StorePage() {
  const { store } = await getSettings();
  return <StoreForm initial={store} />;
}
