import type { Metadata } from "next";
import Link from "next/link";
import { PrintingAnimation } from "@/components/printing-animation";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="page-container flex min-h-screen flex-col items-center justify-center py-16 text-center">
      <PrintingAnimation />
      <h1 className="text-3xl sm:text-4xl">This page has run out of ink</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        The page may have moved, or the product is no longer listed.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/printers">Browse printers</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Go to the homepage</Link>
        </Button>
      </div>
    </main>
  );
}
