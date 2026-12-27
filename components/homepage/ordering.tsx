import Image from "next/image";
import { ContactLink } from "@/components/contact-link";
import { telUrl, whatsappUrl } from "@/lib/contact";
import type { StoreDetails } from "@/lib/settings-schema";

const LINK = "font-medium text-primary underline underline-offset-4";

export function Ordering({ store }: { store: StoreDetails }) {
  const rows = [
    {
      title: "Order by WhatsApp or phone",
      text: "Send us the model. We confirm the price and that it is in stock.",
      action: (
        <ContactLink
          href={whatsappUrl(store)}
          channel="whatsapp"
          placement="ordering"
          className={LINK}
        >
          Message us
        </ContactLink>
      ),
    },
    {
      title: "Collect it or get it delivered",
      text: "Pick it up from our shop in Hafeez Centre, or ask us to deliver it.",
      action: (
        <a href="#contact" className={LINK}>
          Find the shop
        </a>
      ),
    },
    {
      title: "Printer repairs",
      text: "Tell us the model and the problem, and we will have a look.",
      action: (
        <ContactLink
          href={telUrl(store)}
          channel="phone"
          placement="repairs"
          className={LINK}
        >
          Call about a repair
        </ContactLink>
      ),
    },
  ];

  return (
    <section
      aria-labelledby="ordering-heading"
      className="grid gap-8 lg:grid-cols-2 lg:gap-16"
    >
      <div className="relative aspect-3/2 overflow-hidden rounded-xl lg:aspect-auto">
        <Image
          src="/images/hero-image-2.webp"
          alt="Technician replacing a toner cartridge"
          fill
          sizes="(min-width: 1024px) 600px, 100vw"
          className="object-cover"
        />
      </div>
      <div>
        <h2 id="ordering-heading" className="text-2xl sm:text-3xl">
          Ordering and repairs
        </h2>
        <ul className="mt-6 divide-y border-y">
          {rows.map(({ title, text, action }) => (
            <li key={title} className="py-5">
              <h3 className="text-lg tracking-normal">{title}</h3>
              <p className="mt-1 mb-2 text-muted-foreground">{text}</p>
              {action}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
