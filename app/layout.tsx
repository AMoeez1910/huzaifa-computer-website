import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import { IS_PRODUCTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const metropolis = localFont({
  variable: "--font-metropolis",
  src: [
    { path: "./fonts/Metropolis-Regular.woff2", weight: "400" },
    { path: "./fonts/Metropolis-Medium.woff2", weight: "500" },
    { path: "./fonts/Metropolis-SemiBold.woff2", weight: "600" },
    { path: "./fonts/Metropolis-Bold.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  applicationName: SITE_NAME,
  appleWebApp: { title: "HC" },
  // Preview and local builds must never compete with the live site in search.
  robots: IS_PRODUCTION
    ? { index: true, follow: true, "max-image-preview": "large" }
    : { index: false, follow: false },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={metropolis.variable}>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
