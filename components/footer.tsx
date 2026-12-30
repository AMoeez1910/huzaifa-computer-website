import Link from "next/link";
import { SiWhatsapp } from "react-icons/si";
import { ContactLink } from "@/components/contact-link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { formatHours, telUrl, whatsappUrl } from "@/lib/contact";
import { WEEKDAYS, type StoreDetails } from "@/lib/settings-schema";
import { MAP_URL, SITE_NAME, SOCIAL_LINKS } from "@/lib/site";

const MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4167.470528873578!2d74.3433854!3d31.516092600000004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3919059ec9c13881%3A0xd7eada72dd063ade!2sHuzaifa%20Computer!5e1!3m2!1sen!2s!4v1768310377814!5m2!1sen!2s";

/** Joins days in a row that are all open or all closed, as "Monday to Saturday". */
function groupDays(openDays: StoreDetails["openDays"]) {
  const groups: { first: string; last: string; isOpen: boolean }[] = [];
  for (const day of WEEKDAYS) {
    const isOpen = openDays.includes(day);
    const current = groups.at(-1);
    if (current?.isOpen === isOpen) current.last = day;
    else groups.push({ first: day, last: day, isOpen });
  }
  return groups.map(({ first, last, isOpen }) => ({
    days: first === last ? first : `${first} to ${last}`,
    isOpen,
  }));
}

export function Footer({
  store,
  links,
}: {
  store: StoreDetails;
  links: { label: string; href: string }[];
}) {
  return (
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
            className="mt-2 inline-block py-1 font-medium text-primary underline underline-offset-4"
          >
            Open in Google Maps
          </a>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <ContactLink
                href={whatsappUrl(store)}
                channel="whatsapp"
                placement="footer"
              >
                <SiWhatsapp aria-hidden />
                WhatsApp us
              </ContactLink>
            </Button>
            <Button asChild size="lg" variant="outline">
              <ContactLink
                href={telUrl(store)}
                channel="phone"
                placement="footer"
              >
                Call {store.phone}
              </ContactLink>
            </Button>
          </div>

          <table className="mt-8 w-full max-w-sm text-left">
            <caption className="pb-2 text-left font-semibold">
              Opening hours
            </caption>
            <tbody>
              {groupDays(store.openDays).map(({ days, isOpen }) => (
                <tr
                  key={days}
                  className={isOpen ? "" : "text-muted-foreground"}
                >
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
          src={MAP_EMBED}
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
                  <Link
                    href={link.href}
                    className="inline-block py-1.5 text-muted-foreground hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${store.email}`}
                  className="inline-block py-1.5 text-muted-foreground hover:text-foreground"
                >
                  {store.email}
                </a>
              </li>
              {SOCIAL_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-1.5 text-muted-foreground hover:text-foreground"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-sm whitespace-nowrap text-muted-foreground">
            © {new Date().getFullYear()} {SITE_NAME}
          </p>
        </div>
      </div>
    </footer>
  );
}
