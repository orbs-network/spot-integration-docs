import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import { TooltipProvider } from "@/components/ui/tooltip";
import { getSiteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { THEME_COLORS, THEME_INITIALIZER } from "@/lib/theme";

import "./globals.css";

const montserrat = localFont({
  src: "../public/fonts/montserrat-latin.woff2",
  variable: "--font-orbs",
  weight: "400 800",
  display: "swap",
});

/** Animates scrolling from the first click, but not when a page opens at a heading. */
const SMOOTH_SCROLL_INITIALIZER = `
document.addEventListener("click", function () {
  document.documentElement.dataset.smoothScroll = "";
}, { capture: true, once: true });`;

export const metadata: Metadata = {
  applicationName: SITE_NAME,
  authors: [{ name: "Orbs" }],
  category: "technology",
  creator: "Orbs",
  description: SITE_DESCRIPTION,
  keywords: [
    "Orbs",
    "dPERPS",
    "Perps API",
    "dSPOT",
    "Swap quotes",
    "Advanced orders",
    "DEX integration",
    "DeFi",
  ],
  metadataBase: getSiteUrl(),
  openGraph: {
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    title: SITE_NAME,
    type: "website",
  },
  publisher: "Orbs",
  title: {
    default: SITE_NAME,
    template: `%s — ${SITE_NAME}`,
  },
  twitter: {
    card: "summary_large_image",
    description: SITE_DESCRIPTION,
    title: SITE_NAME,
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  initialScale: 1,
  themeColor: THEME_COLORS.light,
  width: "device-width",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className={montserrat.variable} data-scroll-behavior="smooth" data-theme="light" lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INITIALIZER }} />
        <script dangerouslySetInnerHTML={{ __html: SMOOTH_SCROLL_INITIALIZER }} />
      </head>
      <body>
        <a className="skip-link" href="#guide-content">
          Skip to main content
        </a>
        <TooltipProvider delayDuration={200} skipDelayDuration={100}>
          <NuqsAdapter>{children}</NuqsAdapter>
        </TooltipProvider>
      </body>
    </html>
  );
}
