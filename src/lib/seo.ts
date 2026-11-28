import { SITE } from "../site";
import { SCHEMA_GUN } from "./bicim";
import { saatleriOku } from "./saat";
import { BASE_PATH } from "./ortam";

/* Google için LocalBusiness yapılandırılmış verisi (build sırasında HTML'e yazılır) */

/** Link önizlemesi görseli: config'teki paylaşım / kapak görseli, yoksa kategoriye hazır PNG (public/og/) */
export function paylasimGorseli(): string {
  const S = SITE.icerik;
  return S.gorseller?.paylasim || S.gorseller?.hero || `${BASE_PATH}/og/${SITE.kategori}.png`;
}

export function jsonLd(): string {
  const S = SITE.icerik;
  const seo = SITE.seo;
  const url = seo.siteAdresi || undefined;
  const gorsel = paylasimGorseli();
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": seo.schemaTur || "LocalBusiness",
    name: S.ad,
    description: seo.aciklama || S.slogan,
    telephone: S.telefon,
    address: {
      "@type": "PostalAddress",
      streetAddress: S.adres,
      addressLocality: S.ilce,
      addressRegion: S.il || "Kocaeli",
      addressCountry: "TR",
    },
    openingHoursSpecification: saatleriOku(SITE.saatler)
      .map((s, i) => (s ? { "@type": "OpeningHoursSpecification", dayOfWeek: SCHEMA_GUN[i], opens: s.acilis, closes: s.kapanis } : null))
      .filter(Boolean),
  };
  if (url) {
    ld.url = url;
    ld["@id"] = new URL("/#isletme", url).href;
  }
  if (seo.fiyatAraligi) ld.priceRange = seo.fiyatAraligi;
  if (gorsel && url) ld.image = new URL(gorsel, url).href;
  if (S.instagram) ld.sameAs = [S.instagram];
  // aggregateRating BİLEREK YOK: Google, işletmenin kendi sitesinde kendisi hakkındaki puanı
  // ("self-serving review") yıldız olarak göstermez ve başka siteden (Google Haritalar) toplanan
  // puanın işaretlenmesini yasaklar. Puan rozeti sayfada görsel olarak kalır.
  ld.hasMap = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(S.haritaSorgu || S.adres || S.ad);
  if (seo.schemaEk) Object.assign(ld, seo.schemaEk);
  return JSON.stringify(ld).replace(/</g, "\\u003c");
}
