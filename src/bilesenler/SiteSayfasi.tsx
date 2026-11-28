import { SITE } from "../site";
import Tema, { SECILI_KATEGORI } from "../temalar/secili";
import KampanyaBandi from "./Ekler";

/*
 * Sunucu bileşeni: yalnızca bu müşterinin teması koda girer (src/temalar/secili.tsx,
 * scripts/tema-sec.mjs üretir). Önceden 12 temanın hepsi her sitenin JavaScript'indeydi.
 */
export { ANA_BUTON } from "./anaButon";

export default function SiteSayfasi() {
  if (SECILI_KATEGORI !== SITE.kategori) {
    throw new Error(
      `src/temalar/secili.tsx "${SECILI_KATEGORI}" teması için üretilmiş ama site.config.ts kategorisi "${SITE.kategori}". ` +
        `"node scripts/tema-sec.mjs" çalıştırın (npm run dev / npm run build bunu kendisi yapar).`,
    );
  }
  return (
    <>
      <KampanyaBandi />
      <Tema />
    </>
  );
}
