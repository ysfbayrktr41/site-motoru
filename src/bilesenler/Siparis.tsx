"use client";

import { useRef, useState } from "react";
import { telefonDuzenle, telefonGecerli, waHref } from "../lib/bicim";
import { hataMesaji, hataTuru } from "../lib/donustur";
import { AYDINLATMA_SURUMU } from "../lib/kvkk";
import { veri } from "../lib/veri";
import { gecis } from "../lib/gecis";
import { Ikon } from "./Ikon";
import { OnayIsareti } from "./OnayIsareti";
import { useSite } from "./SiteBaglam";

/* Pastane / fırın / çiçekçi sipariş talebi: veritabanına kaydeder, panele düşer. */

export interface SiparisSonuc {
  ozet: string;
  waMesaj: string;
}

export function useSiparis() {
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState("");
  const [sonuc, setSonuc] = useState<SiparisSonuc | null>(null);
  /** Sistem / bağlantı hatasında WhatsApp'a aktarılacak hazır mesaj */
  const [yedekWa, setYedekWa] = useState<string | null>(null);
  /** Görünmez tuzak alanı (bot koruması) */
  const [tuzak, setTuzak] = useState("");
  const surer = useRef(false);

  async function gonder(p: {
    tur: "pasta" | "firin" | "cicek" | "ilan";
    detay: Record<string, string>;
    ad: string;
    telefon: string;
    teslim: string | null;
    ozet: string;
    waMesaj: string;
  }) {
    if (surer.current) return;
    setHata("");
    setYedekWa(null);
    if (p.ad.trim().length < 2) return setHata("Adınızı yazın.");
    if (!telefonGecerli(p.telefon)) return setHata("Telefon numaranızı 05xx xxx xx xx biçiminde yazın.");
    if (tuzak) return gecis(() => setSonuc({ ozet: p.ozet, waMesaj: p.waMesaj }));
    surer.current = true;
    setGonderiliyor(true);
    try {
      const detay: Record<string, string> = {};
      for (const [k, v] of Object.entries(p.detay)) if (v && v.trim()) detay[k] = v.trim().slice(0, 300);
      detay._aydinlatma = AYDINLATMA_SURUMU;
      await veri.siparisOlustur({ tur: p.tur, detay, ad: p.ad.trim(), telefon: telefonDuzenle(p.telefon), teslimTarihi: p.teslim });
      gecis(() => setSonuc({ ozet: p.ozet, waMesaj: p.waMesaj }));
    } catch (e) {
      setHata(hataMesaji(e));
      if (hataTuru(e) !== "kullanici") setYedekWa(p.waMesaj);
    } finally {
      surer.current = false;
      setGonderiliyor(false);
    }
  }

  return { gonder, hataYaz: setHata, gonderiliyor, hata, sonuc, yedekWa, tuzak, setTuzak, sifirla: () => gecis(() => setSonuc(null)) };
}

export function SiparisTamam({
  sonuc,
  butonSinifi,
  sifirla,
  ek,
}: {
  sonuc: SiparisSonuc;
  butonSinifi: string;
  sifirla: () => void;
  ek?: string;
}) {
  const { S } = useSite();
  return (
    <div className="rz rz-tamam form" role="status" aria-live="polite" data-vt="rz">
      <OnayIsareti />
      <h3>Siparişiniz alındı</h3>
      <p className="rz-ozet">{sonuc.ozet}</p>
      <p>
        {S.ad} siparişi görünce fiyatı ve teslimatı onaylamak için size dönecek.
        {ek ? " " + ek : ""}
      </p>
      <div className="rz-tamam-butonlar">
        <a className={butonSinifi} href={waHref(S, sonuc.waMesaj)} target="_blank" rel="noopener">
          <Ikon ad="whatsapp" />
          WhatsApp&apos;tan haber ver
        </a>
        <button type="button" className="rz-baglanti" onClick={sifirla}>
          Yeni sipariş
        </button>
      </div>
    </div>
  );
}

export function FormHata({ hata, yedekWa, butonSinifi }: { hata: string; yedekWa?: string | null; butonSinifi?: string }) {
  const { S } = useSite();
  if (!hata) return null;
  return (
    <div className="rz-hata genis" role="alert">
      <p>{hata}</p>
      {yedekWa && (
        <a className={butonSinifi || "btn"} href={waHref(S, yedekWa)} target="_blank" rel="noopener">
          <Ikon ad="whatsapp" />
          Siparişi WhatsApp&apos;tan gönder
        </a>
      )}
    </div>
  );
}
