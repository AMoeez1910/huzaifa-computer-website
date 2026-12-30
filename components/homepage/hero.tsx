import Image from "next/image";
import Link from "next/link";
import { SiWhatsapp } from "react-icons/si";
import { ContactLink } from "@/components/contact-link";
import { Button } from "@/components/ui/button";
import { whatsappUrl } from "@/lib/contact";
import type { StoreDetails } from "@/lib/settings-schema";

export function Hero({ store }: { store: StoreDetails }) {
  return (
    <section className="page-container pt-4 sm:pt-6 lg:pt-8">
      <div className="grid items-center gap-8 rounded-2xl bg-muted px-6 py-10 sm:px-10 lg:grid-cols-2 lg:px-20 lg:py-14">
        <div>
          <p className="text-lg font-medium sm:text-xl">
            Delivery all over Pakistan
          </p>
          <h1 className="mt-3 text-4xl leading-[1.05] sm:text-5xl xl:text-6xl">
            New and used printers
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 px-6 text-base max-sm:w-full"
            >
              <Link href="/printers">Browse printers</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-foreground bg-transparent px-6 text-base max-sm:w-full"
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
        {/* The photo has a white background, which multiply hides. */}
        <Image
          src="/images/hero-printer.webp"
          alt="HP Color LaserJet all-in-one printer"
          width={994}
          height={857}
          loading="eager"
          fetchPriority="high"
          className="mx-auto w-full max-w-64 mix-blend-multiply sm:max-w-sm lg:max-w-md"
        />
      </div>
    </section>
  );
}
