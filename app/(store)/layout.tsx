import { AnnouncementBar } from "@/components/announcement-bar";
import { Footer } from "@/components/footer";
import { GoogleAnalytics } from "@/components/google-analytics";
import { JsonLd } from "@/components/json-ld";
import { Navbar, type MenuGroup } from "@/components/navbar";
import { getItems } from "@/lib/catalog";
import { getStockedCollections } from "@/lib/collections";
import { getLiveCampaign, getSettings } from "@/lib/settings";
import type { Campaign } from "@/lib/settings-schema";
import { storeJsonLd } from "@/lib/structured-data";

const campaignHref = ({ discountPercent, appliesTo }: Campaign) => {
  const path = appliesTo === "accessories" ? "/accessories" : "/printers";
  return discountPercent > 0 ? `${path}?offers=true` : path;
};

const MENU_GROUPS = ["Technology", "Brand", "Use"] as const;

interface StoreLayoutProps {
  children: React.ReactNode;
}

const StoreLayout = async ({ children }: StoreLayoutProps) => {
  const [{ store }, campaign, printers, accessories] = await Promise.all([
    getSettings(),
    getLiveCampaign(),
    getItems("printers"),
    getItems("accessories"),
  ]);

  const links = getStockedCollections([...printers, ...accessories]).map(
    ({ label, slug, group }) => ({
      label,
      group,
      href: `/collections/${slug}`,
    }),
  );
  const menu: MenuGroup[] = MENU_GROUPS.map((heading) => ({
    heading,
    links: links.filter((link) => link.group === heading),
  })).filter((group) => group.links.length > 0);

  return (
    <div className="flex min-h-screen flex-col">
      <GoogleAnalytics />
      <JsonLd data={storeJsonLd(store)} />
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-card px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      {campaign && (
        <AnnouncementBar
          text={campaign.bannerText}
          linkLabel={
            campaign.discountPercent > 0 ? "See offers" : "Browse printers"
          }
          href={campaignHref(campaign)}
        />
      )}
      <Navbar store={store} menu={menu} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer
        store={store}
        links={[
          { label: "All printers", href: "/printers" },
          { label: "Accessories", href: "/accessories" },
          { label: "Printer repair", href: "/printer-repair" },
          ...links
            .filter((link) => link.group === "Brand")
            .map((link) => ({
              label: `${link.label} printers`,
              href: link.href,
            })),
        ]}
      />
    </div>
  );
};

export default StoreLayout;
