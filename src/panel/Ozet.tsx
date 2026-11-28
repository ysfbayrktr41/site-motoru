"use client";

import { useMemo } from "react";
import type { RandevuTanim } from "../kategoriler";
import type { Randevu, Siparis } from "../tipler";
import { GUNLER, tarihOku } from "../lib/bicim";
import { gunIndex } from "../lib/saat";

/* =====================================================================
   Son 30 gün özeti: kaç talep geldi, kaçı onaylandı / iptal, en çok
   seçilen hizmetler, en yoğun gün ve saat. Veriler panelin zaten
   yüklediği kayıtlardan (sahibin kendi verisi, RLS) hesaplanır.
   ===================================================================== */

const OTUZ_GUN = 30 * 24 * 3600_000;

function say<T>(liste: T[], anahtar: (x: T) => string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const x of liste) for (const k of anahtar(x)) if (k) m.set(k, (m.get(k) || 0) + 1);
  return Array.from(m.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"));
}

function Cubuklar({ veri, birim }: { veri: [string, number][]; birim: string }) {
  if (!veri.length) return <p className="pnl-soluk pnl-kucuk">Henüz veri yok.</p>;
  const enCok = veri[0][1];
  return (
    <ul className="pnl-cubuklar">
      {veri.map(([ad, n]) => (
        <li key={ad}>
          <span>{ad}</span>
          <b>
            {n} <span className="pnl-soluk pnl-kucuk">{birim}</span>
          </b>
          <i aria-hidden="true">
            <span style={{ width: `${Math.max(4, Math.round((n / enCok) * 100))}%` }} />
          </i>
        </li>
      ))}
    </ul>
  );
}

export default function Ozet({
  randevular,
  siparisler,
  tanim,
  siparisVar,
}: {
  randevular: Randevu[];
  siparisler: Siparis[];
  tanim: RandevuTanim | null;
  siparisVar: boolean;
}) {
  const r = useMemo(() => {
    const sinir = Date.now() - OTUZ_GUN;
    const son = randevular.filter((x) => x.kaynak !== "blok" && Date.parse(x.created_at) >= sinir);
    const site = son.filter((x) => (x.kaynak || "site") === "site");
    const gecerli = son.filter((x) => x.durum !== "iptal");
    return {
      toplam: son.length,
      site: site.length,
      elle: son.length - site.length,
      onay: son.filter((x) => x.durum === "onaylandi").length,
      bekleyen: son.filter((x) => x.durum === "bekliyor").length,
      iptal: son.filter((x) => x.durum === "iptal").length,
      musteriIptal: son.filter((x) => !!x.musteri_iptal_at).length,
      hizmetler: say(gecerli, (x) =>
        x.hizmetler?.length ? x.hizmetler.map((h) => h.ad) : x.hizmet_ad ? x.hizmet_ad.split(", ") : [],
      ).slice(0, 6),
      gunler: say(gecerli, (x) => [GUNLER[gunIndex(tarihOku(x.tarih))]]).slice(0, 3),
      saatler: say(gecerli, (x) => [x.saat.slice(0, 2) + ":00"]).slice(0, 3),
    };
  }, [randevular]);

  const s = useMemo(() => {
    const sinir = Date.now() - OTUZ_GUN;
    const son = siparisler.filter((x) => Date.parse(x.created_at) >= sinir);
    return {
      toplam: son.length,
      teslim: son.filter((x) => x.durum === "tamamlandi").length,
      iptal: son.filter((x) => x.durum === "iptal").length,
      urunler: say(
        son.filter((x) => x.durum !== "iptal"),
        (x) => {
          const v = Object.entries(x.detay || {}).find(([k]) => !k.startsWith("_"))?.[1];
          return v ? [String(v)] : [];
        },
      ).slice(0, 6),
    };
  }, [siparisler]);

  const kayit = tanim?.kayitAdi || "randevu";

  return (
    <section className="pnl-bolum" aria-labelledby="pnl-oz-bas">
      <div className="pnl-bolum-bas">
        <h2 id="pnl-oz-bas">Son 30 gün</h2>
      </div>
      <p className="pnl-soluk pnl-kucuk">Son 30 günde oluşturulan kayıtlar. Kapatılan saatler sayılmaz.</p>

      {tanim && (
        <>
          <div className="pnl-ozet-kartlar">
            <div className="pnl-ozet-kart">
              <b>{r.toplam}</b>
              <span>
                {kayit} ({r.site} siteden, {r.elle} telefonla)
              </span>
            </div>
            <div className="pnl-ozet-kart">
              <b>{r.onay}</b>
              <span>onaylandı</span>
            </div>
            <div className="pnl-ozet-kart">
              <b>{r.bekleyen}</b>
              <span>onay bekliyor</span>
            </div>
            <div className="pnl-ozet-kart">
              <b>{r.iptal}</b>
              <span>iptal{r.musteriIptal ? ` (${r.musteriIptal} müşteri kendisi)` : ""}</span>
            </div>
          </div>
          {tanim.hizmetListesi && (
            <div className="pnl-grup">
              <h3>En çok seçilen {tanim.hizmetListesi === "ilan" ? "ilanlar" : "hizmetler"}</h3>
              <Cubuklar veri={r.hizmetler} birim={kayit} />
            </div>
          )}
          <div className="pnl-grup">
            <h3>En yoğun günler ve saatler</h3>
            <Cubuklar veri={[...r.gunler, ...r.saatler]} birim={kayit} />
          </div>
        </>
      )}

      {siparisVar && (
        <>
          <div className="pnl-ozet-kartlar">
            <div className="pnl-ozet-kart">
              <b>{s.toplam}</b>
              <span>sipariş</span>
            </div>
            <div className="pnl-ozet-kart">
              <b>{s.teslim}</b>
              <span>teslim edildi</span>
            </div>
            <div className="pnl-ozet-kart">
              <b>{s.iptal}</b>
              <span>iptal</span>
            </div>
          </div>
          <div className="pnl-grup">
            <h3>En çok sipariş edilenler</h3>
            <Cubuklar veri={s.urunler} birim="sipariş" />
          </div>
        </>
      )}
    </section>
  );
}
