"use client";

import { useState } from "react";
import type { RandevuTanim } from "../kategoriler";
import type { Icerik, Personel, Randevu } from "../tipler";
import { isoTarih, uzunTarih, waMusteri } from "../lib/bicim";
import { istanbulSimdi } from "../lib/zaman";
import { randevuIptalLinki } from "../bilesenler/ortak";

/* Yarının randevuları + her biri için hazır mesajlı WhatsApp hatırlatma butonu */

const ANAHTAR = "site-motoru-hatirlatma";

/** Bu tarayıcıda hatırlatma gönderildi olarak işaretlenen randevular (yalnızca id) */
function gonderilenler(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(ANAHTAR) || "[]") as string[]);
  } catch {
    return new Set();
  }
}

export function hatirlatmaMesaji(r: Randevu, icerik: Icerik, tanim: RandevuTanim, personel?: Personel): string {
  const kim = r.musteri_ad ? `Merhaba ${r.musteri_ad.split(" ")[0]}` : "Merhaba";
  const ne = r.hizmet_ad ? ` (${r.hizmet_ad})` : "";
  const kiminle = personel ? `, ${personel.ad}` : "";
  return (
    `${kim}, yarın ${uzunTarih(r.tarih)} saat ${r.saat}${ne}${kiminle} ${tanim.kayitIyelik} var; sizi bekliyoruz. — ${icerik.ad}` +
    (icerik.adres ? `\nAdres: ${icerik.adres}, ${icerik.ilce}` : "") +
    (r.kod ? `\nGelemeyecekseniz lütfen haber verin ya da buradan iptal edin: ${randevuIptalLinki(r.kod)}` : "\nGelemeyecekseniz lütfen haber verin.")
  );
}

export default function Hatirlatma({
  liste,
  icerik,
  tanim,
  personel = [],
}: {
  liste: Randevu[];
  icerik: Icerik;
  tanim: RandevuTanim;
  personel?: Personel[];
}) {
  const d = istanbulSimdi();
  d.setDate(d.getDate() + 1);
  const yarin = isoTarih(d);
  const yarinkiler = liste
    .filter((r) => r.tarih === yarin && r.durum !== "iptal" && r.kaynak !== "blok" && r.telefon)
    .sort((a, b) => a.saat.localeCompare(b.saat));
  const [gonderilen, setGonderilen] = useState<Set<string>>(() => (typeof window === "undefined" ? new Set() : gonderilenler()));
  const isaretle = (id: string) => {
    const y = new Set(gonderilen).add(id);
    setGonderilen(y);
    try {
      // en fazla son 300 kayıt
      localStorage.setItem(ANAHTAR, JSON.stringify([...y].slice(-300)));
    } catch {
      /* kota */
    }
  };
  const [acik, setAcik] = useState(true);

  return (
    <div className="pnl-hatirlat">
      <button type="button" className="pnl-hatirlat-bas" aria-expanded={acik} onClick={() => setAcik((a) => !a)}>
        <b>Yarın için hatırlatma</b>
        <span className="pnl-soluk">
          {yarinkiler.length
            ? `${uzunTarih(yarin)} · ${yarinkiler.length} ${tanim.kayitAdi} · ${yarinkiler.filter((r) => gonderilen.has(r.id)).length} gönderildi`
            : `${uzunTarih(yarin)} için ${tanim.kayitAdi} yok`}
        </span>
      </button>
      {acik && yarinkiler.length > 0 && (
        <>
          <ul className="pnl-hatirlat-liste">
            {yarinkiler.map((r) => {
              const p = personel.find((x) => x.no === r.kaynak_no);
              const tamam = gonderilen.has(r.id);
              return (
                <li key={r.id} className={tamam ? "pnl-hatirlat-tamam" : undefined}>
                  <span>
                    <b>{r.saat}</b> {r.musteri_ad}
                    {r.hizmet_ad && <span className="pnl-soluk"> · {r.hizmet_ad}</span>}
                    {p && <span className="pnl-soluk"> · {p.ad}</span>}
                    {r.durum === "bekliyor" && <span className="pnl-durum pnl-durum-etiket-bekliyor">Onay bekliyor</span>}
                  </span>
                  <a
                    className="pnl-btn pnl-btn-wa"
                    href={waMusteri(r.telefon, hatirlatmaMesaji(r, icerik, tanim, p))}
                    target="_blank"
                    rel="noopener"
                    onClick={() => isaretle(r.id)}
                  >
                    {tamam ? "Tekrar gönder" : "WhatsApp ile hatırlat"}
                  </a>
                </li>
              );
            })}
          </ul>
          <p className="pnl-soluk pnl-kucuk">
            Butona basınca WhatsApp hazır mesajla açılır; göndermek için WhatsApp&apos;ta onaylarsınız. &quot;Gönderildi&quot; işareti
            yalnızca bu cihazda tutulur.
          </p>
        </>
      )}
    </div>
  );
}
