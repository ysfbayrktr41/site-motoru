import type { ReactNode } from "react";
import { KATEGORILER } from "../../src/kategoriler";
import { BASE_PATH, BUILD_NO, DEMO, VITRIN } from "../../src/lib/ortam";
import { SITE } from "../../src/site";
import { SiteSaglayici } from "../../src/bilesenler/SiteBaglam";
import Hareket from "../../src/bilesenler/Hareket";

/* Site sayfaları (/, /randevu, /menu, /ilan, /kvkk): sadece bu müşterinin teması ve yazı tipleri yüklenir.
   Yazı tipleri yerelde (public/fonts): Google Fonts'a istek gitmez. */

const css = (ad: string) => `${BASE_PATH}/tema/${ad}.css?v=${BUILD_NO}`;

export default function SiteDuzeni({ children }: { children: ReactNode }) {
  const k = SITE.kategori;
  return (
    <>
      {KATEGORILER[k].fontlar.map((f) => (
        <link key={f} rel="preload" href={`${BASE_PATH}/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="" />
      ))}
      <link rel="stylesheet" href={`${BASE_PATH}/fonts/${k}.css?v=${BUILD_NO}`} precedence="yazi" />
      <link rel="stylesheet" href={css("ortak")} precedence="tema" />
      <link rel="stylesheet" href={css(k)} precedence="tema" />
      {DEMO && (
        <div
          role="note"
          style={{
            background: "#111",
            color: "#f5f5f5",
            font: "500 12px/1.4 system-ui, sans-serif",
            textAlign: "center",
            padding: "6px 12px",
          }}
        >
          {VITRIN ? (
            <span lang="en">
              Demo of a fictional business. Bookings stay in your browser.{" "}
              <a href={`${VITRIN}/`} target="_top" style={{ color: "#fff" }}>All demos</a>{" · "}
              <a href={`${BASE_PATH}/panel/`} target="_top" style={{ color: "#fff" }}>Owner panel</a>
            </span>
          ) : (
            "Tanıtım örneğidir · fiyat, saat ve içerikler örnek amaçlıdır; randevular salona iletilmez."
          )}
        </div>
      )}
      <SiteSaglayici>{children}</SiteSaglayici>
      <Hareket />
    </>
  );
}
