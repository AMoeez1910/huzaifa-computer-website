import Image from "next/image";
import Link from "next/link";
import { SiWhatsapp } from "react-icons/si";
import { ContactLink } from "@/components/contact-link";
import { Button } from "@/components/ui/button";
import { getCollection } from "@/lib/collections";
import { whatsappUrl } from "@/lib/contact";
import { sitePhoto } from "@/lib/site";
import type { StoreDetails } from "@/lib/settings-schema";
import type { CatalogItem } from "@/types/catalog";

const SHORTCUTS = [
  "printers-under-25000",
  "wireless-printers",
  "home-printers",
  "office-printers",
].map((slug) => getCollection(slug)!);

export function Hero({
  store,
  printers,
}: {
  store: StoreDetails;
  printers: CatalogItem[];
}) {
  const shortcuts = SHORTCUTS.filter(({ matches }) => printers.some(matches));

  return (
    <section className="relative [--ring:white] bg-[color-mix(in_oklch,var(--primary),black_22%)] text-primary-foreground">
      <div className="page-container relative z-10 flex items-center py-12 lg:min-h-136 lg:py-16">
        <div className="max-sm:w-full">
          <h1 className="text-4xl leading-[1.1] sm:text-5xl xl:text-6xl">
            Printer shop in{" "}
            <span className="sm:block">Hafeez{"\u00a0"}Centre, Lahore</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-primary-foreground/85">
            {printers.length} new and used printers for home and office, with
            prices in PKR. Order on WhatsApp or visit the shop.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 max-sm:w-full bg-white px-6 text-base text-primary hover:bg-white/90"
            >
              <Link href="/printers">Browse printers</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="h-12 max-sm:w-full border border-white/40 bg-transparent px-6 text-base hover:bg-white/10"
            >
              <ContactLink
                href={whatsappUrl(store)}
                channel="whatsapp"
                placement="hero"
              >
                <SiWhatsapp className="size-5" aria-hidden />
                Ask on WhatsApp
              </ContactLink>
            </Button>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1 max-sm:text-[0.9375rem] sm:gap-x-6">
            {shortcuts.map(({ slug, label }) => (
              <li key={slug}>
                <Link
                  href={`/collections/${slug}`}
                  className="inline-block py-2 underline decoration-white/40 underline-offset-4 hover:decoration-current"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* On wide screens the photo fades into the blue behind the text. */}
      <div className="relative aspect-2/1 lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-3/5 lg:mask-l-from-55%">
        <Image
          src={sitePhoto("office-printer.webp")}
          alt="White office printer on a cabinet"
          fill
          sizes="(min-width: 1024px) 60vw, 100vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover object-right"
        />
      </div>
    </section>
  );
}
