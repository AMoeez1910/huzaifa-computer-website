import Image from "next/image";
import Link from "next/link";
import { ContactLink } from "@/components/shared/contact-link";
import { ROUTES } from "@/constants/routes";
import { TEXT_LINK } from "@/constants/styles";
import type { StoreDetails } from "@/schemas/settings";
import { getWhatsappUrl } from "@/utils/contact";
import { getSitePhotoUrl } from "@/utils/url";

interface OrderingProps {
  store: StoreDetails;
}

export const Ordering = ({ store }: OrderingProps) => {
  const rows = [
    {
      title: "Order by WhatsApp or phone",
      text: "Send us the model. We confirm the price and that it is in stock.",
      action: (
        <ContactLink
          href={getWhatsappUrl(store)}
          channel="whatsapp"
          placement="ordering"
          className={TEXT_LINK}
        >
          Message us
        </ContactLink>
      ),
    },
    {
      title: "Get it delivered or collect it",
      text: "We deliver all over Pakistan. You can also pick it up from our shop.",
      action: (
        <a href="#contact" className={TEXT_LINK}>
          Find the shop
        </a>
      ),
    },
    {
      title: "Printer repairs",
      text: "Tell us the model and the problem, and we will have a look.",
      action: (
        <Link href={ROUTES.PRINTER_REPAIR} className={TEXT_LINK}>
          Get a printer repaired
        </Link>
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
          src={getSitePhotoUrl("using-printer.webp")}
          alt="Hand pressing a button on an all-in-one printer"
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
};
