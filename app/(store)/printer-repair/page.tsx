import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ContactLink } from "@/components/contact-link";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { getItems } from "@/lib/catalog";
import {
  REPAIR_MESSAGE,
  formatHours,
  telUrl,
  whatsappUrl,
} from "@/lib/contact";
import { stockSummary } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { repairJsonLd } from "@/lib/structured-data";

const DESCRIPTION =
  "Printer not working? Send us the model and the problem, or bring it to our shop in Hafeez Centre, Lahore. Call or message Huzaifa Computer.";

export const metadata: Metadata = pageMetadata({
  title: "Printer repair shop in Lahore",
  description: DESCRIPTION,
  path: "/printer-repair",
});

const CHECKS = [
  {
    problem: "Paper jam",
    check:
      "Turn the printer off, open the covers and take out every piece of paper, including small torn ones. Pull slowly with both hands.",
  },
  {
    problem: "Faded pages",
    check:
      "The toner or ink may be low. On a laser printer, take the toner out, rock it gently from side to side and put it back.",
  },
  {
    problem: "Lines or marks on the page",
    check:
      "Run the cleaning page from the printer's menu if it has one. A mark that repeats down the page often means a worn cartridge or roller.",
  },
  {
    problem: "Computer says the printer is offline",
    check:
      "Turn the printer and the router off and on. Check that the printer and the computer are on the same Wi-Fi network.",
  },
  {
    problem: "Printer does not turn on",
    check:
      "Plug it straight into a wall socket you know is working, and try another power cable if you have one.",
  },
];

const PrinterRepairPage = async () => {
  const [{ store }, printers] = await Promise.all([
    getSettings(),
    getItems("printers"),
  ]);

  return (
    <div className="page-container pt-5 pb-16">
      <JsonLd data={repairJsonLd(DESCRIPTION)} />
      <Breadcrumbs
        crumbs={[{ label: "Printer repair", href: "/printer-repair" }]}
      />

      <div className="mt-4 grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h1 className="text-3xl sm:text-4xl">Printer repair in Lahore</h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Printer not working? Tell us the model and the problem, and we will
            have a look. A photo of the page or the error on the screen helps.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <ContactLink
                href={whatsappUrl(store, REPAIR_MESSAGE)}
                channel="whatsapp"
                placement="repairs"
              >
                <SiWhatsapp className="size-5" aria-hidden />
                Message us
              </ContactLink>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 px-6 text-base"
            >
              <ContactLink
                href={telUrl(store)}
                channel="phone"
                placement="repairs"
              >
                <Phone aria-hidden />
                {store.phone}
              </ContactLink>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {store.shop}, {store.street}, {store.city}. Open{" "}
            {formatHours(store)}.
          </p>
        </div>
        <div className="relative aspect-3/2 overflow-hidden rounded-xl">
          <Image
            src="/images/hero-image-2.webp"
            alt="Technician replacing a toner cartridge"
            fill
            sizes="(min-width: 1024px) 600px, 100vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        </div>
      </div>

      <section aria-labelledby="checks-heading" className="mt-16">
        <h2 id="checks-heading" className="text-2xl sm:text-3xl">
          Try this first
        </h2>
        <p className="mt-2 text-muted-foreground">
          These problems can often be fixed at home.
        </p>
        <dl className="mt-6 divide-y border-y">
          {CHECKS.map(({ problem, check }) => (
            <div
              key={problem}
              className="grid gap-1 py-5 lg:grid-cols-[1fr_2fr] lg:gap-8"
            >
              <dt className="text-lg font-semibold">{problem}</dt>
              <dd className="max-w-2xl text-muted-foreground">{check}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="replace-heading" className="mt-16">
        <h2 id="replace-heading" className="text-2xl sm:text-3xl">
          Need another printer instead?
        </h2>
        <p className="mt-2 text-muted-foreground">
          We sell new and used printers. {stockSummary(printers)}
        </p>
        <Button asChild variant="outline" size="lg" className="mt-5">
          <Link href="/printers">See all printers</Link>
        </Button>
      </section>
    </div>
  );
};

export default PrinterRepairPage;
