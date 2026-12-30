import Link from "next/link";
import { SiFacebook, SiInstagram, SiTiktok } from "react-icons/si";
import { Logo } from "@/components/layout/logo";
import { ContactButton } from "@/components/shared/contact-button";
import { SOCIAL_LINKS } from "@/constants/navigation";
import { MAP_EMBED_URL, MAP_URL, SITE_NAME } from "@/constants/site";
import { TEXT_LINK } from "@/constants/styles";
import type { StoreDetails } from "@/schemas/settings";
import type { PageLink } from "@/types/navigation";
import { formatHours, groupOpenDays } from "@/utils/contact";

const FOOTER_LINK =
  "inline-block py-1.5 text-muted-foreground hover:text-foreground";

const SOCIAL_ICONS = {
  Facebook: SiFacebook,
  Instagram: SiInstagram,
  TikTok: SiTiktok,
};

interface FooterProps {
  store: StoreDetails;
  links: PageLink[];
}

export const Footer = ({ store, links }: FooterProps) => (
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
        <address className="mt-4 text-lg leading-relaxed text-muted-foreground not-italic">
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
          className={`mt-2 inline-block py-1 ${TEXT_LINK}`}
        >
          Open in Google Maps
        </a>

        <div className="mt-6 flex flex-wrap gap-3">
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

        <table className="mt-8 w-full max-w-sm text-left">
          <caption className="pb-2 text-left font-semibold">
            Opening hours
          </caption>
          <tbody>
            {groupOpenDays(store.openDays).map(({ days, isOpen }) => (
              <tr key={days} className={isOpen ? "" : "text-muted-foreground"}>
                <th scope="row" className="py-1 font-normal">
                  {days}
                </th>
                <td className="py-1 text-right tabular-nums">
                  {isOpen ? formatHours(store) : "Closed"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <iframe
        src={MAP_EMBED_URL}
        title={`Map to ${SITE_NAME}, Hafeez Centre, Lahore`}
        className="h-80 w-full rounded-xl border lg:h-full lg:min-h-112"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>

    <div className="border-t">
      <div className="page-container flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
        <Logo />
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={FOOTER_LINK}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={`mailto:${store.email}`} className={FOOTER_LINK}>
                {store.email}
              </a>
            </li>
          </ul>
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <p className="text-sm whitespace-nowrap text-muted-foreground">
            © {new Date().getFullYear()} {SITE_NAME}
          </p>
          <ul className="-mx-3 flex">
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
      </div>
    </div>
  </footer>
);
