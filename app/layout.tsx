import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { Orbitron, Sora } from "next/font/google";
import { reel, services, site } from "@/lib/content";
import "./globals.css";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const orbitron = Orbitron({ subsets: ["latin"], variable: "--font-orbitron", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  applicationName: site.name,
  keywords: [
    "media production studio",
    "film production",
    "brand films",
    "commercial photography",
    "creative direction",
    "post production",
    "colour grading",
    "IZAGHI",
    "イサギ",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

// Runs before first paint: enable the motion layout only when JS runs and motion is allowed.
// Falls back to the static layout if the motion bundle hasn't booted within 6s.
const motionGate = `(function(d){var h=d.documentElement;h.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/[?&]motion=off/.test(location.search)){h.classList.add('motion');setTimeout(function(){if(!h.classList.contains('motion-ready'))h.classList.remove('motion')},6000)}})(document)`;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#org`,
      name: site.name,
      alternateName: site.katakana,
      url: site.url,
      logo: `${site.url}/icon.svg`,
      slogan: site.tagline,
      foundingDate: site.founded,
      email: site.email,
      sameAs: site.socials.map((s) => s.href),
    },
    {
      "@type": "ProfessionalService",
      "@id": `${site.url}/#studio`,
      name: `${site.name} — Media Production Studio`,
      url: site.url,
      image: `${site.url}/opengraph-image.jpg`,
      description: site.description,
      parentOrganization: { "@id": `${site.url}/#org` },
      areaServed: "Worldwide",
      knowsAbout: services.map((s) => s.title),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Production services",
        itemListElement: services.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.title, description: s.body },
        })),
      },
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      publisher: { "@id": `${site.url}/#org` },
      inLanguage: "en",
    },
    ...(reel.src
      ? [
          {
            "@type": "VideoObject",
            name: reel.title,
            description: site.description,
            thumbnailUrl: `${site.url}${reel.poster}`,
            contentUrl: `${site.url}${reel.src}`,
            uploadDate: `${site.founded}-01-01`,
            duration: reel.duration,
          },
        ]
      : []),
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  preload("/media/seal-320.webp", { as: "image", fetchPriority: "high" });
  return (
    <html lang="en" className={`${sora.variable} ${orbitron.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionGate }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
