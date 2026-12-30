import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { requireAdmin } from "@/services/auth";

interface AdminPanelLayoutProps {
  children: React.ReactNode;
}

const AdminPanelLayout = async ({ children }: AdminPanelLayoutProps) => {
  await requireAdmin();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="page-container flex flex-wrap items-center gap-x-8 pt-3 md:h-18 md:flex-nowrap md:pt-0">
          <div className="max-sm:[&_span]:hidden">
            <Logo href={ROUTES.ADMIN_PRODUCTS} />
          </div>
          <div className="order-last w-full md:order-none md:w-auto">
            <AdminNav />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Button asChild variant="ghost">
              <Link href={ROUTES.HOME} target="_blank">
                View site
              </Link>
            </Button>
            <form action={signOut}>
              <Button variant="ghost">Sign out</Button>
            </form>
          </div>
        </div>
      </header>
      <main className="page-container py-6 sm:py-8">{children}</main>
    </div>
  );
};

export default AdminPanelLayout;
