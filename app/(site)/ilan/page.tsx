import type { Metadata } from "next";
import { SITE } from "../../../src/site";
import IlanSayfasi from "../../../src/bilesenler/IlanSayfasi";

export const metadata: Metadata = {
  title: `İlan | ${SITE.icerik.ad}`,
  description: `${SITE.icerik.ad} ilan ayrıntısı: fotoğraf, fiyat, özellikler ve hızlı iletişim.`,
  alternates: SITE.seo.siteAdresi ? { canonical: "/ilan/" } : undefined,
};

export default function Ilan() {
  return <IlanSayfasi />;
}
