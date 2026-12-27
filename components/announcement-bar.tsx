"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { track } from "@/lib/analytics";

export function AnnouncementBar({
  text,
  linkLabel,
  href,
}: {
  text: string;
  linkLabel: string;
  href: string;
}) {
  // The homepage has no segment, and shows the offer itself.
  if (useSelectedLayoutSegment() === null) return null;

  return (
    <Link
      href={href}
      onClick={() =>
        track("select_promotion", {
          promotion_name: text,
          creative_slot: "announcement_bar",
        })
      }
      className="block [--ring:white] focus-visible:outline-2 focus-visible:-outline-offset-4 bg-primary text-sm text-primary-foreground"
    >
      <span className="page-container flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 py-2.5 text-center">
        <span className="font-medium">{text}</span>
        <span className="underline underline-offset-4">{linkLabel}</span>
      </span>
    </Link>
  );
}
