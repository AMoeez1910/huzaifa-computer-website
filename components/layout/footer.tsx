import Link from "next/link";
import { SiFacebook, SiInstagram, SiTiktok } from "react-icons/si";
import { Logo } from "@/components/layout/logo";
import { ContactButton } from "@/components/shared/contact-button";
import { SOCIAL_LINKS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { MAP_EMBED_URL, MAP_URL, SITE_NAME } from "@/constants/site";
import { TEXT_LINK } from "@/constants/styles";
import type { StoreDetails } from "@/schemas/settings";
import type { MenuGroup } from "@/types/navigation";
import { cn } from "@/utils/cn";
import { formatHours, groupOpenDays } from "@/utils/contact";

const FOOTER_LINK =
  "flex min-h-9 items-center text-muted-foreground hover:text-foreground";

const SOCIAL_ICONS = {
  Facebook: SiFacebook,
  Instagram: SiInstagram,
  TikTok: SiTiktok,
};

interface FooterProps {
  store: StoreDetails;
  menu: MenuGroup[];
}

export const Footer = ({ store, menu }: FooterProps) => (
  <footer className="border-t bg-card">
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="page-container grid gap-8 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16"
    >
      <div>
        <h2 id="contact-heading" className="text-2xl sm:text-3xl">
          Visit us in Hafeez Centre
        </h2>
        <div className="mt-6 flex flex-wrap gap-x-10 gap-y-8">
          <div>
            <h3 className="font-semibold">Address</h3>
            <address className="mt-2 leading-relaxed text-muted-foreground not-italic">
              {store.shop}
              <br />
              {store.street}
              <br />
              {store.city} {store.postalCode}
            </address>
            <a
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-9 items-center ${TEXT_LINK}`}
            >
              Open in Google Maps
            </a>
          </div>
          <div>
            <h3 className="font-semibold">Opening hours</h3>
            <dl className="mt-2 leading-relaxed">
              {groupOpenDays(store.openDays).map(({ days, isOpen }) => (
                <div key={days} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{days}</dt>
                  <dd className="whitespace-nowrap tabular-nums">
                    {isOpen ? formatHours(store) : "Closed"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <ContactButton
            store={store}
            channel="whatsapp"
            placement="footer"
            size="lg"
          >
            WhatsApp us
          </ContactButton>
          <ContactButton
            store={store}
            channel="phone"
            placement="footer"
            size="lg"
            variant="outline"
          >
            Call {store.phone}
          </ContactButton>
        </div>
      </div>

      <iframe
        src={MAP_EMBED_URL}
        title={`Map to ${SITE_NAME}, Hafeez Centre, Lahore`}
        className="h-64 w-full rounded-xl border lg:h-80"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>

    <div className="border-t">
      <div className="page-container grid gap-8 py-10 md:grid-cols-2 lg:gap-16">
        <div>
          <Logo />
          <a
            href={`mailto:${store.email}`}
            className={cn(FOOTER_LINK, "mt-3 w-fit")}
          >
            {store.email}
          </a>
          <ul className="-ml-3 flex">
            {SOCIAL_LINKS.map(({ label, href }) => {
              const Icon = SOCIAL_ICONS[label];
              return (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
                  >
                    <Icon className="size-5" aria-hidden />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-4">
          {menu.map(({ heading, links }) => (
            <div key={heading}>
              <h3 className="font-semibold">{heading}</h3>
              <ul className="mt-2">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className={FOOTER_LINK}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </div>

    <div className="border-t">
      <div className="page-container flex items-center justify-between gap-4 py-3 text-sm text-muted-foreground">
        <p>
          © {new Date().getFullYear()} {SITE_NAME}
        </p>
        <Link href={ROUTES.PRIVACY} className={FOOTER_LINK}>
          Privacy
        </Link>
      </div>
    </div>
  </footer>
);
