import Link from "next/link";
import { Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { ContactLink } from "@/components/contact-link";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { telUrl, whatsappUrl } from "@/lib/contact";
import type { StoreDetails } from "@/lib/settings-schema";

export interface MenuGroup {
  heading: string;
  links: { label: string; href: string }[];
}

export function Navbar({
  store,
  menu,
}: {
  store: StoreDetails;
  menu: MenuGroup[];
}) {
  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="page-container flex h-16 items-center gap-3 sm:gap-6 lg:h-20">
        <Logo />

        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Printers</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="w-136 p-4">
                  <div className="grid grid-cols-3 gap-4">
                    {menu.map((group) => (
                      <div key={group.heading}>
                        <p className="px-3 pb-1 text-sm text-muted-foreground">
                          {group.heading}
                        </p>
                        <ul>
                          {group.links.map((link) => (
                            <li key={link.href}>
                              <NavigationMenuLink asChild>
                                <Link
                                  href={link.href}
                                  className="py-2 text-sm font-medium"
                                >
                                  {link.label}
                                </Link>
                              </NavigationMenuLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <NavigationMenuLink asChild>
                    <Link
                      href="/printers"
                      className="mt-3 bg-muted text-center text-sm font-semibold"
                    >
                      See all printers
                    </Link>
                  </NavigationMenuLink>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                asChild
                className={navigationMenuTriggerStyle()}
              >
                <Link href="/accessories">Accessories</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                asChild
                className={navigationMenuTriggerStyle()}
              >
                <Link href="/printer-repair">Repairs</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                asChild
                className={navigationMenuTriggerStyle()}
              >
                <Link href="/#contact">Visit us</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden lg:inline-flex">
            <ContactLink
              href={telUrl(store)}
              channel="phone"
              placement="header"
            >
              <Phone aria-hidden />
              {store.phone}
            </ContactLink>
          </Button>
          <Button asChild>
            <ContactLink
              href={whatsappUrl(store)}
              channel="whatsapp"
              placement="header"
            >
              <SiWhatsapp aria-hidden />
              <span className="max-sm:sr-only">WhatsApp</span>
            </ContactLink>
          </Button>
          <MobileMenu menu={menu} />
        </div>
      </div>
    </header>
  );
}
