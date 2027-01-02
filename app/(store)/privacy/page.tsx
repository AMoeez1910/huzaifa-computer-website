import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ROUTES } from "@/constants/routes";
import { SITE_NAME } from "@/constants/site";
import { TEXT_LINK } from "@/constants/styles";
import { getSettings } from "@/services/settings";
import { getPageMetadata } from "@/utils/seo";

const SECTION_TITLE = "text-xl";
const GOOGLE_DATA_URL =
  "https://policies.google.com/technologies/partner-sites";
const ANALYTICS_OPT_OUT_URL = "https://tools.google.com/dlpage/gaoptout";

export const metadata: Metadata = getPageMetadata({
  title: "Privacy policy",
  description:
    "What the Huzaifa Computer website records when you visit, what we do with your messages, and how to ask us to delete them.",
  path: ROUTES.PRIVACY,
});

const PrivacyPage = async () => {
  const { store } = await getSettings();

  return (
    <div className="page-container pt-5 pb-16">
      <Breadcrumbs
        crumbs={[{ label: "Privacy policy", href: ROUTES.PRIVACY }]}
      />
      <h1 className="mt-4 text-3xl sm:text-4xl">Privacy policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated 2 January 2027
      </p>

      <div className="mt-8 max-w-2xl space-y-8 [&_p]:mt-2 [&_p]:text-muted-foreground">
        <section>
          <h2 className={SECTION_TITLE}>On this website</h2>
          <p>
            You can look at our products without an account. There is no online
            payment, so we never ask for card details here.
          </p>
        </section>

        <section>
          <h2 className={SECTION_TITLE}>When you contact us</h2>
          <p>
            If you call, email or message us on WhatsApp, we see your number or
            email address and what you send us. We use it to answer you and to
            arrange your order, delivery or repair. We do not sell it.
          </p>
        </section>

        <section>
          <h2 className={SECTION_TITLE}>Visits and cookies</h2>
          <p>
            We use Google Analytics to see how many people visit, which pages
            and products they open, what they search for on this website, and
            whether they tap WhatsApp or call. It uses cookies and collects
            details such as your device, browser and rough location.{" "}
            <a href={GOOGLE_DATA_URL} className={TEXT_LINK}>
              How Google uses this data
            </a>
          </p>
          <p>
            You can block cookies in your browser and the website will still
            work. On a computer you can also{" "}
            <a href={ANALYTICS_OPT_OUT_URL} className={TEXT_LINK}>
              turn off Google Analytics
            </a>{" "}
            on every website.
          </p>
        </section>

        <section>
          <h2 className={SECTION_TITLE}>Other companies</h2>
          <p>
            The companies that host our website and photos receive your internet
            address when a page loads, as with any website. So does Google when
            the map at the bottom of the page loads, and the map may set its own
            cookies. WhatsApp, Facebook, Instagram and TikTok have their own
            privacy policies.
          </p>
        </section>

        <section>
          <h2 className={SECTION_TITLE}>Questions</h2>
          <p>
            To ask about your messages or order details, or to have them
            deleted, email{" "}
            <a href={`mailto:${store.email}`} className={TEXT_LINK}>
              {store.email}
            </a>{" "}
            or call {store.phone}. {SITE_NAME}, {store.shop}, {store.street},{" "}
            {store.city} {store.postalCode}, Pakistan.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPage;
