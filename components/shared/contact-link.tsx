"use client";

import type { CatalogItem } from "@/types/catalog";
import { getItemParams, track } from "@/utils/analytics";

type ContactLinkProps = Omit<React.ComponentProps<"a">, "target" | "rel"> & {
  href: string;
  channel: "whatsapp" | "phone";
  placement: string;
  item?: CatalogItem;
};

export const ContactLink = ({
  channel,
  placement,
  item,
  ...props
}: ContactLinkProps) => (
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
        ...(item && getItemParams(item)),
      })
    }
  />
);
