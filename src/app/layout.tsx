import type { Metadata } from "next";
import { Barlow, Fraunces, Inter } from "next/font/google";
import { EnquireProvider } from "@/components/EnquireOverlay";
import { SiteEditor } from "@/components/SiteEditor";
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
  title: "Aarya Stays",
  description: "Thoughtfully designed stays with the perfect blend of comfort, style and convenience.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${inter.variable} ${barlow.variable} font-sans antialiased`}>
        <EnquireProvider>{children}</EnquireProvider>
        <SiteEditor />
      </body>
    </html>
  );
}
