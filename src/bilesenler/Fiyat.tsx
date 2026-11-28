"use client";

import { useMemo } from "react";
import type { Oge } from "../tipler";
import { etkinFiyatTipi, fiyatGosterimiOku, fiyatYazi } from "../lib/fiyat";
import { WaLink, sinif } from "./ortak";
import { useSite } from "./SiteBaglam";

/* =====================================================================
   Temalarda fiyat gösterimi. Site ayarı icerik.fiyatGosterimi'nden
   (panel > Bilgiler), öğe ayarı oge.fiyatTipi'nden gelir.
   ===================================================================== */

export function useFiyat() {
  const { S } = useSite();
  const mod = fiyatGosterimiOku(S.fiyatGosterimi);
  return useMemo(() => {
    const gizli = (o: Oge) => etkinFiyatTipi(o, mod) === "gizli";
    return {
      mod,
      /** Görünecek fiyat yazısı ("" ise yazma) */
      yaz: (o: Oge) => fiyatYazi(o, mod),
      gizli,
      /** Listede en az bir fiyat gizli mi (alt nota "fiyat için yazın" eklemek için) */
      biriGizli: (l: Oge[] | undefined) => (l || []).some(gizli),
      /** Listede hiç görünen fiyat yok mu (başlıklardan "fiyatlar" sözünü kaldırmak için) */
      hicFiyatYok: (l: Oge[] | undefined) => !(l || []).some((o) => fiyatYazi(o, mod) !== ""),
    };
  }, [mod]);
}

/** Kartlarda gizli fiyatın yerine: "Fiyat için yazın" (WhatsApp, öğe adıyla hazır mesaj) */
export function FiyatSor({ oge, className }: { oge: Oge; className?: string }) {
  return (
    <WaLink
      className={sinif("fiyat-sor", className)}
      mesaj={`Merhaba, ${oge.no ? `${oge.no} numaralı ilan (${oge.ad})` : oge.ad} için fiyat bilgisi alabilir miyim?`}
      aria-label={`${oge.ad} için fiyatı WhatsApp'tan sorun`}
    >
      Fiyat için yazın
    </WaLink>
  );
}

/**
 * Fiyat yazısı ya da (gizliyse) "Fiyat için yazın" bağlantısı.
 * sor=false: gizliyse hiçbir şey yazma (sık listelerde; altına <FiyatNotu> konur).
 */
export function FiyatEtiket({ oge, className, sor = true }: { oge: Oge; className?: string; sor?: boolean }) {
  const F = useFiyat();
  const y = F.yaz(oge);
  if (y) return <span className={className}>{y}</span>;
  if (sor && F.gizli(oge)) return <FiyatSor oge={oge} />;
  return null;
}

/** Listenin altında tek satır: fiyatı gizli kalem varsa "Fiyat bilgisi için WhatsApp'tan yazın" */
export function FiyatNotu({ liste, className }: { liste: Oge[] | undefined; className?: string }) {
  const F = useFiyat();
  if (!F.biriGizli(liste)) return null;
  return (
    <p className={sinif("fiyat-notu", className)}>
      {F.hicFiyatYok(liste) ? "Fiyat bilgisi için" : "Fiyatı yazmayan hizmetler için"}{" "}
      <WaLink mesaj="Merhaba, fiyat bilgisi almak istiyorum.">WhatsApp&apos;tan yazın</WaLink>; hemen dönelim.
    </p>
  );
}
