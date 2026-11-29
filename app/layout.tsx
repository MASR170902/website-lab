import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { LanguageProvider } from "@/components/language-provider";
import { getCmsContent } from "@/lib/db";
import { getSiteUrl, SITE_KEYWORDS } from "@/lib/seo";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-sans",
  display: "swap",
  adjustFontFallback: true,
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PNS Laboratory — Programming & Network Security Lab | Telkom University Purwokerto",
    template: "%s | PNS Laboratory",
  },
  description:
    "Official website of PNS Laboratory (Programming & Network Security Lab) at Faculty of Electrical Engineering (FTE), Building TT 303, Telkom University Purwokerto. Research, practicum documentation, organization, and Aspiration Space.",
  keywords: SITE_KEYWORDS,
  applicationName: "PNS Laboratory",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "PNS Laboratory — Telkom University Purwokerto",
    title: "PNS Laboratory — Programming & Network Security Lab",
    description:
      "Academic research and practicum laboratory focusing on programming, computer networks, cryptography, and cybersecurity at Telkom University Purwokerto.",
    locale: "en_US",
    alternateLocale: ["id_ID"],
    images: [
      {
        url: "/background.jpg",
        width: 1600,
        height: 900,
        alt: "PNS Laboratory — Programming & Network Security Lab at Telkom University Purwokerto",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PNS Laboratory — Programming & Network Security Lab",
    description:
      "Official academic research & practicum laboratory at Telkom University Purwokerto (FTE Building TT 303).",
    images: ["/background.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('pns-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const cms = getCmsContent();
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: "PNS Laboratory",
        alternateName: [
          "PNS Lab",
          "Programming & Network Security Lab",
          "Programming and Network Security Laboratory",
          "Laboratorium PNS Telkom University Purwokerto",
        ],
        inLanguage: ["en", "id"],
      },
      {
        "@type": "ResearchOrganization",
        "@id": `${siteUrl}/#organization`,
        name: "PNS Laboratory — Programming & Network Security Lab",
        alternateName: ["PNS Lab", "PNS Laboratory"],
        url: `${siteUrl}/`,
        logo: `${siteUrl}/logo-programming.png`,
        image: `${siteUrl}/background.jpg`,
        email: cms.global.email || "lab-psd@ittelkom-pwt.ac.id",
        sameAs: cms.global.instagramUrl ? [cms.global.instagramUrl] : [],
        parentOrganization: {
          "@type": "CollegeOrUniversity",
          name: "Telkom University Purwokerto",
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: "Faculty of Electrical Engineering (FTE), Building TT 303",
          addressLocality: "Purwokerto",
          addressRegion: "Jawa Tengah",
          addressCountry: "ID",
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={plusJakarta.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body>
        <LanguageProvider initialCmsGlobal={cms.global}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
