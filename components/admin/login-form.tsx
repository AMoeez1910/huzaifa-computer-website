"use client";

import { TextField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { useSignIn } from "@/hooks/use-sign-in";

export const LoginForm = () => {
  const { error, isSigningIn, handleSubmit } = useSignIn();
  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <TextField
        id="email"
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        required
        className="h-11"
      />
      <TextField
        id="password"
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        className="h-11"
      />
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={isSigningIn}>
        {isSigningIn ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
};
