import Image from "next/image";
import Link from "next/link";
import { ContactButton } from "@/components/shared/contact-button";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import type { StoreDetails } from "@/schemas/settings";

interface HeroProps {
  store: StoreDetails;
}

export const Hero = ({ store }: HeroProps) => (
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
          <Button asChild size="xl" className="max-sm:w-full">
            <Link href={ROUTES.PRINTERS}>Browse printers</Link>
          </Button>
          <ContactButton
            store={store}
            channel="whatsapp"
            placement="hero"
            size="xl"
            variant="outline"
            className="border-foreground bg-transparent max-sm:w-full"
          >
            Ask on WhatsApp
          </ContactButton>
        </div>
      </div>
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
