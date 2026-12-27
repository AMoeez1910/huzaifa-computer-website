import { IS_PRODUCTION } from "@/lib/site";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * Google Analytics for the storefront. The setup runs inline, before React
 * hydrates, so events fired on page load are never lost.
 */
export function GoogleAnalytics() {
  if (!IS_PRODUCTION || !GA_ID) return null;

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",${JSON.stringify(GA_ID)});`,
        }}
      />
      <script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
      />
    </>
  );
}
