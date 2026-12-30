import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/shared/json-ld";
import { ROUTES } from "@/constants/routes";
import type { PageLink } from "@/types/navigation";
import { getBreadcrumbJsonLd } from "@/utils/structured-data";

interface BreadcrumbsProps {
  crumbs: PageLink[];
}

export const Breadcrumbs = ({ crumbs }: BreadcrumbsProps) => {
  const trail = [{ label: "Home", href: ROUTES.HOME }, ...crumbs];
  return (
    <nav aria-label="Breadcrumb">
      <JsonLd data={getBreadcrumbJsonLd(trail)} />
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        {trail.map((crumb, index) => (
          <li
            key={crumb.href}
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
};
