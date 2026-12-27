import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, type Crumb } from "@/lib/structured-data";

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const trail = [{ label: "Home", href: "/" }, ...crumbs];
  return (
    <nav aria-label="Breadcrumb">
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        {trail.map((crumb, index) => (
          <li
            key={crumb.href}
            // On a phone the page's own name is right below, in the heading.
            className="flex items-center gap-1 max-sm:not-first:last:hidden"
          >
            {index > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {index === trail.length - 1 ? (
              <span aria-current="page" className="py-1">
                {crumb.label}
              </span>
            ) : (
              <Link href={crumb.href} className="py-1 hover:text-foreground">
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
