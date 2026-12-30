import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { SITE_NAME } from "@/constants/site";

interface LogoProps {
  href?: string;
}

export const Logo = ({ href = ROUTES.HOME }: LogoProps) => (
  <Link
    href={href}
    className="flex shrink-0 items-center gap-2.5"
    aria-label={`${SITE_NAME}, home`}
  >
    <Image
      src="/images/logo/hc-logo.webp"
      alt=""
      width={48}
      height={48}
      loading="eager"
      className="size-10 object-contain lg:size-12"
    />
    <span className="text-[1.0625rem] font-bold tracking-tight whitespace-nowrap text-primary lg:text-xl">
      {SITE_NAME}
    </span>
  </Link>
);
