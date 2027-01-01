import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const sans = Space_Grotesk({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });

// name first: it is what people search for
const title = `${site.name} | ${site.role} at ${site.company}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: `${site.name} Portfolio`,
  keywords: site.keywords,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: `${site.name} Portfolio`,
    title,
    description: site.description,
    locale: site.locale,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: title }],
    firstName: site.name.split(" ")[0],
    lastName: site.name.split(" ").slice(1).join(" "),
  },
  twitter: { card: "summary_large_image", title, description: site.description, images: ["/og.png"] },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Search Console: a GOOGLE_SITE_VERIFICATION repo variable overrides the code in content/site.ts
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || site.googleVerification },
  formatDetection: { email: false, telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#03040a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <head>
        {/* lets CSS hide animated elements before JS runs, without hiding them from no-JS visitors or crawlers */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <noscript><style>{".intro{display:none!important}"}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
