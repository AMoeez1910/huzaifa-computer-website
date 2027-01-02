"use client";

import { useActionState } from "react";
import { unstable_rethrow } from "next/navigation";
import { signIn } from "@/app/admin/actions";
import { TextField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";

const trySignIn: typeof signIn = (last, form) =>
  signIn(last, form).catch((error) => {
    unstable_rethrow(error);
    return {
      email: String(form.get("email")),
      problem: "Could not reach the website. Check your internet.",
    };
  });

export const LoginForm = () => {
  const [result, submit, isSigningIn] = useActionState(trySignIn, null);
  return (
    <form action={submit} className="mt-6 space-y-5">
      <TextField
        id="email"
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        defaultValue={result?.email}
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
      {result && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {result.problem}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={isSigningIn}>
        {isSigningIn ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
};
