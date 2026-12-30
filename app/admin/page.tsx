import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";

const AdminPage = () => {
  redirect(ROUTES.ADMIN_PRODUCTS);
};

export default AdminPage;
