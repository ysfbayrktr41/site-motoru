import type { Metadata } from "next";
import { SITE } from "../../../src/site";
import MenuSayfasi from "../../../src/bilesenler/MenuSayfasi";

export const metadata: Metadata = {
  title: `Menü | ${SITE.icerik.ad}`,
  description: `${SITE.icerik.ad} menüsü ve fiyatları (${SITE.icerik.ilce}, ${SITE.icerik.il}).`,
  alternates: SITE.seo.siteAdresi ? { canonical: "/menu/" } : undefined,
};

export default function Menu() {
  return <MenuSayfasi />;
}
