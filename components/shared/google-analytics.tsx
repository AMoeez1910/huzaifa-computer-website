import { GA_ID, IS_PRODUCTION } from "@/constants/env";

export const GoogleAnalytics = () => {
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
};
