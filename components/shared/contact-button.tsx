import { Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { ContactLink } from "@/components/shared/contact-link";
import { Button } from "@/components/ui/button";
import type { StoreDetails } from "@/schemas/settings";
import type { CatalogItem } from "@/types/catalog";
import { getPhoneUrl, getWhatsappUrl } from "@/utils/contact";

interface ContactButtonProps extends Pick<
  React.ComponentProps<typeof Button>,
  "variant" | "size" | "className"
> {
  store: StoreDetails;
  channel: "whatsapp" | "phone";
  placement: string;
  message?: string;
  item?: CatalogItem;
  children: React.ReactNode;
}

export const ContactButton = ({
  store,
  channel,
  placement,
  message,
  item,
  children,
  ...button
}: ContactButtonProps) => {
  const isWhatsapp = channel === "whatsapp";
  const Icon = isWhatsapp ? SiWhatsapp : Phone;
  return (
    <Button asChild {...button}>
      <ContactLink
        href={isWhatsapp ? getWhatsappUrl(store, message) : getPhoneUrl(store)}
        channel={channel}
        placement={placement}
        item={item}
      >
        <Icon aria-hidden />
        {children}
      </ContactLink>
    </Button>
  );
};
