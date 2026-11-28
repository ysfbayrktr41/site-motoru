"use client";

import { useMemo, useState } from "react";
import type { RandevuTanim } from "../kategoriler";
import type { Icerik, Randevu } from "../tipler";
import { isoTarih } from "../lib/bicim";
import { saatDisiRandevular } from "../lib/etki";
import { istanbulSimdi } from "../lib/zaman";
import Etkilenenler from "./Etkilenenler";
import { GUNLER } from "../lib/bicim";
import { hataMesaji } from "../lib/donustur";
import { dk, saatOku } from "../lib/saat";

/* Çalışma saatleri: 7 gün, açık/kapalı + açılış/kapanış */

interface Gun {
  acik: boolean;
  acilis: string;
  kapanis: string;
}

const oku = (saatler: string[]): Gun[] =>
  GUNLER.map((_, i) => {
    const s = saatOku(saatler[i]);
    return s ? { acik: true, acilis: s.acilis, kapanis: s.kapanis } : { acik: false, acilis: "09:00", kapanis: "19:00" };
  });

export default function SaatDuzen({
  saatler,
  kaydet,
  randevular = [],
  kapaliTarihler = [],
  icerik,
  tanim,
}: {
  saatler: string[];
  kaydet: (s: string[]) => Promise<void>;
  /** İleri tarihli randevular: yeni saatlerin dışında kalanlar uyarı olarak listelenir */
  randevular?: Randevu[];
  kapaliTarihler?: string[];
  icerik: Icerik;
  tanim: RandevuTanim | null;
}) {
  const [gunler, setGunler] = useState<Gun[]>(() => oku(saatler));
  const [degisti, setDegisti] = useState(false);
  const [bekle, setBekle] = useState(false);
  const [hata, setHata] = useState("");

  const degis = (i: number, y: Partial<Gun>) => {
    setGunler((l) => l.map((g, j) => (j === i ? { ...g, ...y } : g)));
    setDegisti(true);
  };

  const taslak = useMemo(() => gunler.map((g) => (g.acik ? `${g.acilis}-${g.kapanis}` : "Kapalı")), [gunler]);
  const disarida = useMemo(
    () => (tanim ? saatDisiRandevular(randevular, taslak, kapaliTarihler, isoTarih(istanbulSimdi())) : []),
    [tanim, randevular, taslak, kapaliTarihler],
  );

  const gonder = async () => {
    setHata("");
    for (const [i, g] of gunler.entries()) {
      if (g.acik && (!g.acilis || !g.kapanis)) return setHata(`${GUNLER[i]} için açılış ve kapanış saatini yazın.`);
      if (g.acik && g.acilis === g.kapanis) return setHata(`${GUNLER[i]}: açılış ve kapanış aynı olamaz.`);
    }
    setBekle(true);
    try {
      await kaydet(gunler.map((g) => (g.acik ? `${g.acilis}-${g.kapanis}` : "Kapalı")));
      setDegisti(false);
    } catch (e) {
      setHata(hataMesaji(e, { panel: true }));
    } finally {
      setBekle(false);
    }
  };

  return (
    <section className="pnl-bolum" aria-labelledby="pnl-sa-bas">
      <div className="pnl-bolum-bas">
        <h2 id="pnl-sa-bas">Çalışma saatleri</h2>
      </div>
      <p className="pnl-soluk pnl-kucuk">
        Sitede &quot;Şu an açık&quot; bilgisi ve randevu saatleri buna göre hesaplanır. Gece yarısını geçiyorsa kapanışı
        ertesi günün saati olarak yazın (ör. 09:00 – 01:00).
      </p>
      <ul className="pnl-saatler">
        {gunler.map((g, i) => (
          <li key={GUNLER[i]} className={g.acik ? "" : "pnl-kapali"}>
            <label className="pnl-onay">
              <input type="checkbox" checked={g.acik} onChange={(e) => degis(i, { acik: e.target.checked })} />
              <b>{GUNLER[i]}</b>
            </label>
            {g.acik ? (
              <span className="pnl-saat-girdi">
                <input type="time" step={900} value={g.acilis} aria-label={`${GUNLER[i]} açılış`} onChange={(e) => degis(i, { acilis: e.target.value })} />
                <span aria-hidden="true">–</span>
                <input type="time" step={900} value={g.kapanis} aria-label={`${GUNLER[i]} kapanış`} onChange={(e) => degis(i, { kapanis: e.target.value })} />
                {g.acilis && g.kapanis && dk(g.kapanis) <= dk(g.acilis) && <small className="pnl-soluk">ertesi gün</small>}
              </span>
            ) : (
              <span className="pnl-soluk">Kapalı</span>
            )}
          </li>
        ))}
      </ul>
      {tanim && (
        <Etkilenenler
          liste={disarida}
          icerik={icerik}
          tanim={tanim}
          baslik={`${disarida.length} ${tanim.kayitAdi} ${degisti ? "yeni saatlerin" : "çalışma saatlerinin"} dışında kalıyor:`}
          aciklama="Randevular kendiliğinden iptal edilmez. Müşteriye haber verin, sonra Randevular sekmesinden iptal edin ya da saati değiştirin."
        />
      )}
      {hata && (
        <p className="pnl-hata" role="alert">
          {hata}
        </p>
      )}
      <div className="pnl-kaydet-cubuk">
        <span className="pnl-soluk">{degisti ? "Kaydedilmemiş değişiklik var" : "Kayıtlı"}</span>
        <button type="button" className="pnl-btn pnl-btn-ana" disabled={bekle || !degisti} onClick={gonder}>
          {bekle ? "Kaydediliyor…" : "Saatleri kaydet"}
        </button>
      </div>
    </section>
  );
}
