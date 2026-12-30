import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/layout/logo";

const AdminLoginPage = () => (
  <main className="grid min-h-screen place-items-center p-4">
    <div className="w-full max-w-sm rounded-xl border bg-card p-6 sm:p-8">
      <Logo />
      <h1 className="mt-6 text-2xl">Admin sign in</h1>
      <LoginForm />
    </div>
  </main>
);

export default AdminLoginPage;
