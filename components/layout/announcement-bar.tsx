"use client";

import Link from "next/link";
import type { PageLink } from "@/types/navigation";
import { track } from "@/utils/analytics";

interface AnnouncementBarProps {
  text: string;
  link: PageLink;
}

export const AnnouncementBar = ({ text, link }: AnnouncementBarProps) => (
  <Link
    href={link.href}
    onClick={() =>
      track("select_promotion", {
        promotion_name: text,
        creative_slot: "announcement_bar",
      })
    }
    className="block bg-primary text-sm text-primary-foreground [--ring:white] focus-visible:outline-2 focus-visible:-outline-offset-4"
  >
    <span className="page-container flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 py-2.5 text-center">
      <span className="font-medium">{text}</span>
      <span className="underline underline-offset-4">{link.label}</span>
    </span>
  </Link>
);
