"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import type { MenuGroup } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const MAIN_LINKS = [
  { label: "All printers", href: "/printers" },
  { label: "Accessories", href: "/accessories" },
  { label: "Repairs", href: "/printer-repair" },
  { label: "Visit us", href: "/#contact" },
];

export function MobileMenu({ menu }: { menu: MenuGroup[] }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[85%] gap-0 overflow-y-auto pb-8">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Browse printers and accessories
          </SheetDescription>
        </SheetHeader>

        <nav className="px-4">
          <ul className="border-b pb-3">
            {MAIN_LINKS.map((link) => (
              <li key={link.href}>
                <SheetClose asChild>
                  <Link
                    href={link.href}
                    className="block py-3 text-lg font-semibold"
                  >
                    {link.label}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
          {menu.map((group) => (
            <div key={group.heading} className="pt-5">
              <p className="text-sm text-muted-foreground">{group.heading}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <SheetClose asChild>
                      <Link
                        href={link.href}
                        className="flex h-11 items-center rounded-full border px-4 font-medium active:bg-muted"
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
