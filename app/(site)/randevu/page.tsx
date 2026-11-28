import type { Metadata } from "next";
import { KATEGORILER } from "../../../src/kategoriler";
import { SITE } from "../../../src/site";
import RandevuSayfasi from "../../../src/bilesenler/RandevuSayfasi";

const tanim = KATEGORILER[SITE.kategori].randevu;

export const metadata: Metadata = {
  title: `${tanim ? tanim.baslik : "Sipariş"} | ${SITE.icerik.ad}`,
  description: tanim ? `${SITE.icerik.ad} için online ${tanim.kayitAdi}: boş saati seçin, talebinizi gönderin.` : SITE.icerik.slogan,
  // kök düzendeki canonical "/" bu sayfayı ana sayfaya bağlamasın
  alternates: SITE.seo.siteAdresi ? { canonical: "/randevu/" } : undefined,
};

export default function Randevu() {
  return <RandevuSayfasi />;
}
