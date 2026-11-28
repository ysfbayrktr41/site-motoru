"use client";

import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from "react";
import { useSite } from "./SiteBaglam";

/*
 * Ana sayfadaki randevu formu ilk açılışta indirilmez: bölüm ekrana yaklaşınca
 * (ya da bir "randevu al" bağlantısına basılınca) ayrı JavaScript parçası olarak yüklenir.
 * /randevu sayfası formu doğrudan (bekletmeden) kullanır.
 */

const Form = lazy(() => import("./RandevuFormu").then((m) => ({ default: m.RandevuFormu })));

interface Ozellik {
  butonSinifi: string;
}

/* Takvim bu süre içinde açılmazsa ziyaretçiye telefon / WhatsApp yolu gösterilir */
const BEKLEME_SINIRI_MS = 8000;

function YerTutucu({ yer }: { yer: RefObject<HTMLDivElement | null> }) {
  const { S } = useSite();
  const [gecikti, setGecikti] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setGecikti(true), BEKLEME_SINIRI_MS);
    return () => window.clearTimeout(t);
  }, []);
  const tel = S.telefon.replace(/\s+/g, "");
  return (
    <div className="rz rz-yer" ref={yer} aria-busy={!gecikti}>
      {!gecikti ? (
        <p className="rz-bilgi">Takvim yükleniyor…</p>
      ) : (
        <div className="rz-yedek">
          <p className="rz-bilgi">Takvim şu an açılmadı. Telefonla ya da WhatsApp&apos;tan randevu alabilirsiniz.</p>
          <p>
            <a className="btn btn-cizgi-koyu" href={`tel:${tel}`}>Ara: {S.telefon}</a>
            {S.whatsapp && (
              <>
                {" "}
                <a className="btn btn-cizgi-koyu" href={`https://wa.me/${S.whatsapp}`} target="_blank" rel="noopener">
                  WhatsApp
                </a>
              </>
            )}
          </p>
        </div>
      )}
    </div>
  );
}

export function RandevuFormu({ butonSinifi }: Ozellik) {
  const [ac, setAc] = useState(false);
  const yer = useRef<HTMLDivElement>(null);
  const secilen = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (ac) return;
    const yukle = () => setAc(true);
    const sec = (e: Event) => {
      secilen.current = (e as CustomEvent<string | undefined>).detail || secilen.current;
      yukle();
    };
    window.addEventListener("rz-sec", sec);
    if (window.location.hash === "#randevu") yukle();
    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window && yer.current) {
      io = new IntersectionObserver((g) => g.some((x) => x.isIntersecting) && yukle(), { rootMargin: "900px 0px" });
      io.observe(yer.current);
    } else yukle();
    return () => {
      window.removeEventListener("rz-sec", sec);
      io?.disconnect();
    };
  }, [ac]);

  if (!ac) return <YerTutucu yer={yer} />;
  return (
    <Suspense fallback={<YerTutucu yer={yer} />}>
      <Form butonSinifi={butonSinifi} baslangicOge={secilen.current} />
    </Suspense>
  );
}
