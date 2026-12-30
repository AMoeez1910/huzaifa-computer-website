"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin/dashboard", label: "Products" },
  { href: "/admin/offers", label: "Offers" },
  { href: "/admin/store", label: "Store details" },
];

export const AdminNav = () => {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="-mx-3 flex md:mx-0">
        {LINKS.map(({ href, label }) => {
          const isCurrent = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex h-12 items-center border-b-2 px-3 font-medium md:h-18",
                  isCurrent
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
