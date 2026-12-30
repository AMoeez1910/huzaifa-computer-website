import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ContactButton } from "@/components/shared/contact-button";
import { JsonLd } from "@/components/shared/json-ld";
import { Button } from "@/components/ui/button";
import { REPAIR_MESSAGE } from "@/constants/contact";
import { REPAIR_CHECKS } from "@/constants/repair";
import { ROUTES } from "@/constants/routes";
import { getItems } from "@/services/catalog";
import { getSettings } from "@/services/settings";
import { formatHours } from "@/utils/contact";
import { getStockSummary } from "@/utils/pricing";
import { getPageMetadata } from "@/utils/seo";
import { getRepairJsonLd } from "@/utils/structured-data";

const DESCRIPTION =
  "Printer not working? Send us the model and the problem, or bring it to our shop in Hafeez Centre, Lahore. Call or message Huzaifa Computer.";

export const metadata: Metadata = getPageMetadata({
  title: "Printer repair shop in Lahore",
  description: DESCRIPTION,
  path: ROUTES.PRINTER_REPAIR,
});

const PrinterRepairPage = async () => {
  const [{ store }, printers] = await Promise.all([
    getSettings(),
    getItems("printers"),
  ]);

  return (
    <div className="page-container pt-5 pb-16">
      <JsonLd data={getRepairJsonLd(DESCRIPTION)} />
      <Breadcrumbs
        crumbs={[{ label: "Printer repair", href: ROUTES.PRINTER_REPAIR }]}
      />

      <div className="mt-4 grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h1 className="text-3xl sm:text-4xl">Printer repair in Lahore</h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Printer not working? Tell us the model and the problem, and we will
            have a look. A photo of the page or the error on the screen helps.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ContactButton
              store={store}
              channel="whatsapp"
              placement="repairs"
              message={REPAIR_MESSAGE}
              size="xl"
            >
              Message us
            </ContactButton>
            <ContactButton
              store={store}
              channel="phone"
              placement="repairs"
              size="xl"
              variant="outline"
            >
              {store.phone}
            </ContactButton>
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
          {REPAIR_CHECKS.map(({ problem, check }) => (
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
          We sell new and used printers. {getStockSummary(printers)}
        </p>
        <Button asChild variant="outline" size="lg" className="mt-5">
          <Link href={ROUTES.PRINTERS}>See all printers</Link>
        </Button>
      </section>
    </div>
  );
};

export default PrinterRepairPage;
