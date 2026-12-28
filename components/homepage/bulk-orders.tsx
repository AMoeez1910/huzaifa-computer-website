import { SiWhatsapp } from "react-icons/si";
import { ContactLink } from "@/components/contact-link";
import { Button } from "@/components/ui/button";
import { BULK_MESSAGE, whatsappUrl } from "@/lib/contact";
import type { StoreDetails } from "@/lib/settings-schema";

export function BulkOrders({ store }: { store: StoreDetails }) {
  return (
    <section
      aria-labelledby="bulk-heading"
      className="flex flex-col gap-5 rounded-2xl bg-muted p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-8"
    >
      <div>
        <h2 id="bulk-heading" className="text-2xl">
          Buying in bulk?
        </h2>
        <p className="mt-1.5 max-w-xl text-muted-foreground">
          Need several printers, or a lot of toner, ink or paper? Send us your
          list and we will give you a price.
        </p>
      </div>
      <Button asChild size="lg" className="h-12 shrink-0 px-6 text-base">
        <ContactLink
          href={whatsappUrl(store, BULK_MESSAGE)}
          channel="whatsapp"
          placement="bulk"
        >
          <SiWhatsapp className="size-5" aria-hidden />
          Send your list
        </ContactLink>
      </Button>
    </section>
  );
}
