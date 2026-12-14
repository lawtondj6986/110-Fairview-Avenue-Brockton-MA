import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { SITE, appUrl } from "@/lib/site";
import "./globals.css";

const barlow = Barlow({ variable: "--font-barlow", subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: `${SITE.name} — Licensed Firearms Manufacturer & Dealer · Woburn, MA`, template: `%s · ${SITE.name}` },
  description:
    "OST Defense is a licensed Type 07 firearms manufacturer and dealer in Woburn, Massachusetts. Curated inventory, Massachusetts-compliant transfers, in-person pickup only.",
  openGraph: {
    siteName: SITE.name,
    type: "website",
    locale: "en_US",
    images: [{ url: "/brand/ost-defense-lockup.jpg", width: 1792, height: 1008, alt: "OST Defense" }],
  },
  formatDetection: { telephone: true, address: true },
};

export const viewport: Viewport = { themeColor: "#060706", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
