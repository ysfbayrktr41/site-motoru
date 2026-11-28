import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { KATEGORILER } from "../src/kategoriler";
import { SITE } from "../src/site";
import { paylasimGorseli } from "../src/lib/seo";
import { DEMO } from "../src/lib/ortam";

/* Kök düzen: başlık, açıklama ve link önizlemesi site.config.ts'ten build sırasında yazılır. */

const S = SITE.icerik;
const seo = SITE.seo;
const paylasim = paylasimGorseli();

export const metadata: Metadata = {
  title: seo.baslik || `${S.ad} | ${S.ilce}, ${S.il}`,
  description: seo.aciklama || S.slogan,
  metadataBase: seo.siteAdresi ? new URL(seo.siteAdresi) : undefined,
  alternates: seo.siteAdresi ? { canonical: "/" } : undefined,
  openGraph: {
    type: "website",
    locale: "tr_TR",
    title: seo.baslik || S.ad,
    description: seo.aciklama || S.slogan,
    siteName: S.ad,
    images: seo.siteAdresi ? [{ url: paylasim, width: 1200, height: 630, alt: S.ad }] : undefined,
  },
  twitter: seo.siteAdresi ? { card: "summary_large_image", images: [paylasim] } : undefined,
  formatDetection: { telephone: false },
  // Demo (Supabase anahtarsız) kurulumlar arama motorlarına kapalı: gerçek işletme adıyla örnek fiyatlar indekslenmesin
  robots: DEMO ? { index: false, follow: false } : undefined,
  // scripts/seo-dosyalari.mjs build sonunda bunu okuyup sitemap.xml ve robots.txt üretir
  other: seo.siteAdresi ? { "site-motoru:adres": seo.siteAdresi } : undefined,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: KATEGORILER[SITE.kategori].renk,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
