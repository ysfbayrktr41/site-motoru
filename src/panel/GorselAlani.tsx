"use client";

import { useId, useRef, useState } from "react";
import { hataMesaji } from "../lib/donustur";

/* =====================================================================
   Panelde fotoğraf alanı: önizleme + "Fotoğraf yükle" (küçültülüp Storage'a
   gider) + elle yol yazma. Storage kurulmamışsa yol yazmak yine çalışır.
   ===================================================================== */

export type GorselYukleyici = (dosya: File) => Promise<string>;

export default function GorselAlani({
  deger,
  degis,
  yukle,
  etiket,
}: {
  deger: string;
  degis: (v: string) => void;
  yukle?: GorselYukleyici;
  etiket: string;
}) {
  const id = useId();
  const girdi = useRef<HTMLInputElement>(null);
  const [bekle, setBekle] = useState(false);
  const [hata, setHata] = useState("");
  const [onizlemeHata, setOnizlemeHata] = useState(false);

  const sec = async (f: File | undefined) => {
    if (!f || !yukle) return;
    setHata("");
    setBekle(true);
    try {
      degis(await yukle(f));
      setOnizlemeHata(false);
    } catch (e) {
      setHata(hataMesaji(e, { panel: true }));
    } finally {
      setBekle(false);
      if (girdi.current) girdi.current.value = "";
    }
  };

  return (
    <span className="pnl-gorsel">
      {deger && !onizlemeHata ? (
        <img src={deger} alt="" className="pnl-gorsel-onizleme" onError={() => setOnizlemeHata(true)} />
      ) : (
        <span className="pnl-gorsel-onizleme pnl-gorsel-bos" aria-hidden="true">
          {deger ? "Önizleme yok" : "Fotoğraf yok"}
        </span>
      )}
      <span className="pnl-gorsel-sag">
        {yukle && (
          <>
            <input
              ref={girdi}
              id={id}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              className="pnl-gizli-dosya"
              onChange={(e) => sec(e.target.files?.[0])}
              disabled={bekle}
            />
            <label htmlFor={id} className={"pnl-btn" + (bekle ? " pnl-btn-mesgul" : "")} aria-disabled={bekle || undefined}>
              {bekle ? "Yükleniyor…" : deger ? "Değiştir" : "Fotoğraf yükle"}
            </label>
          </>
        )}
        {deger && (
          <button type="button" className="pnl-baglanti" onClick={() => degis("")} disabled={bekle}>
            Kaldır
          </button>
        )}
        <input
          type="text"
          value={deger.startsWith("data:") ? "(bu tarayıcıda yüklenen fotoğraf)" : deger}
          readOnly={deger.startsWith("data:")}
          aria-label={`${etiket}: fotoğraf adresi`}
          placeholder="/img/ornek.jpg ya da https://…"
          onChange={(e) => {
            setOnizlemeHata(false);
            degis(e.target.value);
          }}
        />
        {hata && (
          <small className="pnl-hata-kucuk" role="alert">
            {hata}
          </small>
        )}
      </span>
    </span>
  );
}
