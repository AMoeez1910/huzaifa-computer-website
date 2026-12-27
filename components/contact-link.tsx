"use client";

import { itemParams, track } from "@/lib/analytics";
import type { CatalogItem } from "@/types/catalog";

type ContactLinkProps = Omit<React.ComponentProps<"a">, "target" | "rel"> & {
  href: string;
  channel: "whatsapp" | "phone";
  /** Where on the site the link sits, to compare placements in reports. */
  placement: string;
  item?: CatalogItem;
};

/** A call or WhatsApp link that reports the lead to Google Analytics. */
export function ContactLink({
  channel,
  placement,
  item,
  ...props
}: ContactLinkProps) {
  return (
    <a
      {...props}
      {...(channel === "whatsapp" && {
        target: "_blank",
        rel: "noopener noreferrer",
      })}
      onClick={() =>
        track("generate_lead", {
          lead_source: channel,
          placement,
          ...(item && itemParams(item)),
        })
      }
    />
  );
}
