import type { Metadata, Viewport } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { Barlow, Fraunces, Inter } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { EnquireProvider } from "@/components/EnquireOverlay";
import { SiteEditor } from "@/components/SiteEditor";
import { GA_ID } from "@/lib/analytics";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-barlow",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Homestay in Thane | Private 1, 2 & 3 BHK Stays · Aarya Stays",
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "homestay in Thane",
    "best stay in Thane",
    "hotel in Thane",
    "serviced apartments Thane",
    "2 BHK for rent per day Thane",
    "3 BHK stay near Thane Station",
    "Airbnb alternative Thane",
    "short stay apartments Thane West",
    "Aarya Stays",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    title: "Homestay in Thane | Private 1, 2 & 3 BHK Stays · Aarya Stays",
    description: SITE_DESCRIPTION,
    locale: "en_IN",
    images: [{ url: "/images/hero/reading-landscape.webp", alt: "A cosy Aarya Stays living room" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Homestay in Thane | Private 1, 2 & 3 BHK Stays · Aarya Stays",
    description: SITE_DESCRIPTION,
    images: ["/images/hero/reading-landscape.webp"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#2E6A5F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body className={`${fraunces.variable} ${inter.variable} ${barlow.variable} font-sans antialiased`}>
        <EnquireProvider>{children}</EnquireProvider>
        <SiteEditor />
      </body>
      {GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}
    </html>
  );
}
