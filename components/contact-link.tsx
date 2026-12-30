"use client";

import { itemParams, track } from "@/lib/analytics";
import type { CatalogItem } from "@/types/catalog";

type ContactLinkProps = Omit<React.ComponentProps<"a">, "target" | "rel"> & {
  href: string;
  channel: "whatsapp" | "phone";
  placement: string;
  item?: CatalogItem;
};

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
