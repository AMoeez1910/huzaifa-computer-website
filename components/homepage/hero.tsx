import Image from "next/image";
import Link from "next/link";
import { SiWhatsapp } from "react-icons/si";
import { CampaignPrint } from "@/components/homepage/campaign-print";
import { ContactLink } from "@/components/contact-link";
import { Button } from "@/components/ui/button";
import { whatsappUrl } from "@/lib/contact";
import type { Campaign, StoreDetails } from "@/lib/settings-schema";

export function Hero({
  store,
  campaign,
  printerCount,
}: {
  store: StoreDetails;
  campaign: Campaign | null;
  printerCount: number;
}) {
  return (
    <section className="[--ring:white] bg-[color-mix(in_oklch,var(--primary),black_22%)] text-primary-foreground">
      <div className="page-container grid items-center gap-10 pt-12 lg:min-h-136 lg:grid-cols-2 lg:gap-16 lg:py-0">
        <div className="lg:py-16">
          <h1 className="text-4xl leading-[1.1] sm:text-5xl lg:text-6xl">
            Printer shop in Hafeez Centre, Lahore
          </h1>
          <p className="mt-5 max-w-lg text-lg text-primary-foreground/85">
            Compare {printerCount} new and used printers for home and office, with
            prices in PKR. Order by phone or WhatsApp, or visit the shop.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 bg-white px-6 text-base text-primary hover:bg-white/90"
            >
              <Link href="/printers">Browse printers</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="h-12 border border-white/40 bg-transparent px-6 text-base hover:bg-white/10"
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
        </div>

        {campaign ? (
          <div className="self-end lg:pt-10">
            <CampaignPrint campaign={campaign} />
          </div>
        ) : (
          <div className="relative -mx-4 aspect-4/3 self-stretch sm:-mx-6 lg:mr-[calc(50%-50vw)] lg:ml-0 lg:aspect-auto">
            <Image
              src="/images/hero-image.webp"
              alt="Office printer on a cabinet"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              loading="eager"
              fetchPriority="high"
              className="object-cover object-left"
            />
          </div>
        )}
      </div>
    </section>
  );
}
