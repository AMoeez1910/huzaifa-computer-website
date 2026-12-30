import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { GoogleAnalytics } from "@/components/shared/google-analytics";
import { JsonLd } from "@/components/shared/json-ld";
import { getItems } from "@/services/catalog";
import { getLiveCampaign, getSettings } from "@/services/settings";
import { getStockedCollections } from "@/utils/collections";
import { getCampaignLink, getFooterLinks, getMenu } from "@/utils/navigation";
import { getStoreJsonLd } from "@/utils/structured-data";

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

  const collections = getStockedCollections([...printers, ...accessories]);

  return (
    <div className="flex min-h-screen flex-col">
      <GoogleAnalytics />
      <JsonLd data={getStoreJsonLd(store)} />
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-card px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      {campaign && (
        <AnnouncementBar
          text={campaign.bannerText}
          link={getCampaignLink(campaign)}
        />
      )}
      <Navbar store={store} menu={getMenu(collections)} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer store={store} links={getFooterLinks(collections)} />
    </div>
  );
};

export default StoreLayout;
