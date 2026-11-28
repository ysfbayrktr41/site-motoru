"use client";

import type { RandevuTanim } from "../kategoriler";
import type { Icerik, Randevu } from "../tipler";
import { telHref, uzunTarih, waMusteri } from "../lib/bicim";
import type { DisardaNeden } from "../lib/etki";

/* =====================================================================
   Kapatılan gün / değişen çalışma saati yüzünden etkilenen müşteri
   randevuları: kim, ne zaman + WhatsApp'tan haber verme kısayolu.
   Randevulara otomatik dokunulmaz; işletme müşteriyle konuşup karar verir.
   ===================================================================== */

const NEDEN: Record<DisardaNeden, string> = {
  gun_kapali: "gün artık kapalı",
  saat_disi: "çalışma saatlerinin dışında",
  tatil: "tatil olarak kapatılan gün",
};

export default function Etkilenenler({
  liste,
  icerik,
  tanim,
  baslik,
  aciklama,
}: {
  liste: { r: Randevu; neden?: DisardaNeden }[];
  icerik: Icerik;
  tanim: RandevuTanim;
  baslik: string;
  aciklama?: string;
}) {
  if (!liste.length) return null;
  const mesaj = (r: Randevu) =>
    `Merhaba ${r.musteri_ad}, ${uzunTarih(r.tarih)} saat ${r.saat} ${tanim.kayitAdi} kaydınızla ilgili yazıyoruz: ` +
    `o gün/saatte maalesef hizmet veremeyeceğiz. Size uygun başka bir gün ve saat ayarlayalım mı? — ${icerik.ad}`;
  return (
    <div className="pnl-uyari pnl-etkilenen" role="status">
      <p>
        <b>{baslik}</b>
        {aciklama && <> {aciklama}</>}
      </p>
      <ul>
        {liste.map(({ r, neden }) => (
          <li key={r.id}>
            <span>
              <b>
                {uzunTarih(r.tarih)} {r.saat}
              </b>{" "}
              · {r.musteri_ad}
              {r.durum === "bekliyor" ? " (onay bekliyor)" : ""}
              {neden && <span className="pnl-soluk"> — {NEDEN[neden]}</span>}
            </span>
            {r.telefon ? (
              <span className="pnl-etkilenen-aksiyon">
                <a className="pnl-btn pnl-btn-wa" href={waMusteri(r.telefon, mesaj(r))} target="_blank" rel="noopener">
                  WhatsApp&apos;tan haber ver
                </a>
                <a className="pnl-baglanti" href={telHref(r.telefon)}>
                  Ara
                </a>
              </span>
            ) : (
              <span className="pnl-soluk pnl-kucuk">telefon yok</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
