import type { Metadata } from "next";
import { SITE } from "../../../src/site";
import KvkkSayfasi from "../../../src/bilesenler/KvkkSayfasi";

export const metadata: Metadata = {
  title: `KVKK aydınlatma metni | ${SITE.icerik.ad}`,
  description: `${SITE.icerik.ad} web sitesindeki formlarla toplanan kişisel veriler hakkında bilgilendirme.`,
  alternates: SITE.seo.siteAdresi ? { canonical: "/kvkk/" } : undefined,
};

export default function Kvkk() {
  return <KvkkSayfasi />;
}
