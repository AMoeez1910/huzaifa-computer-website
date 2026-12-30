import { ContactButton } from "@/components/shared/contact-button";
import { BULK_MESSAGE } from "@/constants/contact";
import type { StoreDetails } from "@/schemas/settings";

interface BulkOrdersProps {
  store: StoreDetails;
}

export const BulkOrders = ({ store }: BulkOrdersProps) => (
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
    <ContactButton
      store={store}
      channel="whatsapp"
      placement="bulk"
      message={BULK_MESSAGE}
      size="xl"
    >
      Send your list
    </ContactButton>
  </section>
);
