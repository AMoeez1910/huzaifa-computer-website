import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { createClient } from "@/lib/supabase/browser";

export const useSignIn = () => {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const signIn = async (email: string, password: string) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return error.message;

    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (isAdmin === false) {
      await supabase.auth.signOut();
      return "This account does not have access to the admin panel.";
    }
    return null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsSigningIn(true);
    setError(null);

    const problem = await signIn(
      String(form.get("email")),
      String(form.get("password")),
    );
    if (problem) {
      setError(problem);
      setIsSigningIn(false);
      return;
    }
    router.replace(ROUTES.ADMIN_PRODUCTS);
  };

  return { error, isSigningIn, handleSubmit };
};
