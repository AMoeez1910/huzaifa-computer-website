import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { ContactButton } from "@/components/shared/contact-button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { HEADER_LINKS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import type { StoreDetails } from "@/schemas/settings";
import type { MenuGroup } from "@/types/navigation";

interface NavbarProps {
  store: StoreDetails;
  menu: MenuGroup[];
}

export const Navbar = ({ store, menu }: NavbarProps) => (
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
                    href={ROUTES.PRINTERS}
                    className="mt-3 bg-muted text-center text-sm font-semibold"
                  >
                    See all printers
                  </Link>
                </NavigationMenuLink>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
          {HEADER_LINKS.map(({ label, href }) => (
            <NavigationMenuItem key={href}>
              <NavigationMenuLink
                asChild
                className={navigationMenuTriggerStyle()}
              >
                <Link href={href}>{label}</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>

      <div className="ml-auto flex items-center gap-2">
        <ContactButton
          store={store}
          channel="phone"
          placement="header"
          variant="ghost"
          className="hidden lg:inline-flex"
        >
          {store.phone}
        </ContactButton>
        <ContactButton store={store} channel="whatsapp" placement="header">
          <span className="max-sm:sr-only">WhatsApp</span>
        </ContactButton>
        <MobileMenu menu={menu} />
      </div>
    </div>
  </header>
);
