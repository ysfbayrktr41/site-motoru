"use client";

import { useMemo, useState } from "react";
import type { RandevuTanim } from "../kategoriler";
import type { Icerik, Randevu, RandevuAyar } from "../tipler";
import { gunlerdekiRandevular } from "../lib/etki";
import { tatilGunleri, yaklasanTatiller } from "../lib/tatiller";
import Etkilenenler from "./Etkilenenler";
import { isoTarih, uzunTarih } from "../lib/bicim";
import { hataMesaji } from "../lib/donustur";
import { istanbulSimdi } from "../lib/zaman";

/* Online randevu / rezervasyon ayarları */

const SLOTLAR = [10, 15, 20, 30, 45, 60, 90, 120];
const ONCEDEN: [number, string][] = [
  [0, "Hemen"],
  [30, "30 dakika önce"],
  [60, "1 saat önce"],
  [120, "2 saat önce"],
  [180, "3 saat önce"],
  [720, "12 saat önce"],
  [1440, "1 gün önce"],
  [2880, "2 gün önce"],
];

export default function RandevuAyarDuzen({
  ayar,
  tanim,
  kaydet,
  randevular = [],
  icerik,
}: {
  ayar: RandevuAyar;
  tanim: RandevuTanim;
  kaydet: (a: RandevuAyar) => Promise<void>;
  randevular?: Randevu[];
  icerik: Icerik;
}) {
  const [a, setA] = useState<RandevuAyar>(ayar);
  const [yeniTarih, setYeniTarih] = useState("");
  const [degisti, setDegisti] = useState(false);
  const [bekle, setBekle] = useState(false);
  const [hata, setHata] = useState("");

  const degis = (y: Partial<RandevuAyar>) => {
    setA((x) => ({ ...x, ...y }));
    setDegisti(true);
  };
  const bugun = isoTarih(istanbulSimdi());
  const tatiller = useMemo(() => yaklasanTatiller(bugun, Math.max(365, a.ileriGun + 30)), [bugun, a.ileriGun]);
  const etkilenen = useMemo(
    () => gunlerdekiRandevular(randevular, a.kapaliTarihler, bugun).map((r) => ({ r, neden: "tatil" as const })),
    [randevular, a.kapaliTarihler, bugun],
  );
  const tatilEkle = (gunler: string[]) =>
    degis({ kapaliTarihler: Array.from(new Set([...a.kapaliTarihler, ...gunler.filter((g) => g >= bugun)])).sort() });
  const tatilCikar = (gunler: string[]) => degis({ kapaliTarihler: a.kapaliTarihler.filter((x) => !gunler.includes(x)) });

  const gonder = async () => {
    setHata("");
    if (a.kapasite < 1 || a.kapasite > 50) return setHata("Kapasite 1 ile 50 arasında olmalı.");
    if (a.varsayilanSureDk < 5 || a.varsayilanSureDk > 720) return setHata("Varsayılan süre 5 ile 720 dakika arasında olmalı.");
    if (a.ileriGun < 0 || a.ileriGun > 365) return setHata("Kaç gün ileri: 0 ile 365 arasında olmalı.");
    setBekle(true);
    try {
      await kaydet({ ...a, kapaliTarihler: a.kapaliTarihler.filter((t) => t >= bugun).sort() });
      setDegisti(false);
    } catch (e) {
      setHata(hataMesaji(e, { panel: true }));
    } finally {
      setBekle(false);
    }
  };

  const ad = tanim.kayitAdi === "rezervasyon" ? "Online rezervasyon" : "Online randevu";

  return (
    <section className="pnl-bolum pnl-form" aria-labelledby="pnl-ay-bas">
      <div className="pnl-bolum-bas">
        <h2 id="pnl-ay-bas">{ad} ayarları</h2>
      </div>

      <fieldset className="pnl-grup">
        <legend>Durum</legend>
        <label className="pnl-onay pnl-buyuk-onay">
          <input type="checkbox" checked={a.acik} onChange={(e) => degis({ acik: e.target.checked })} />
          <span>
            <b>{ad} açık</b>
            <small className="pnl-soluk">Kapalıyken sitede form yerine WhatsApp butonu görünür.</small>
          </span>
        </label>
        <label>
          <span>
            Formun üstündeki not <small className="pnl-soluk">— isteğe bağlı</small>
          </span>
          <textarea rows={2} maxLength={300} value={a.not || ""} onChange={(e) => degis({ not: e.target.value })} />
        </label>
      </fieldset>

      <fieldset className="pnl-grup">
        <legend>Takvim</legend>
        <label>
          <span>Saatler kaç dakikada bir listelensin</span>
          <select value={a.slotDk} onChange={(e) => degis({ slotDk: Number(e.target.value) })}>
            {SLOTLAR.map((s) => (
              <option key={s} value={s}>
                {s} dakika
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{tanim.kapasiteEtiket}</span>
          <input type="number" min={1} max={50} value={a.kapasite} onChange={(e) => degis({ kapasite: Number(e.target.value) || 1 })} />
        </label>
        <label>
          <span>
            Varsayılan süre (dakika){" "}
            <small className="pnl-soluk">— süresi yazılmamış hizmetler ve hizmet seçilmeyen talepler için</small>
          </span>
          <input
            type="number"
            min={5}
            max={720}
            value={a.varsayilanSureDk}
            onChange={(e) => degis({ varsayilanSureDk: Number(e.target.value) || 30 })}
          />
        </label>
        <label>
          <span>Kaç gün sonrasına kadar alınabilir</span>
          <input type="number" min={0} max={365} value={a.ileriGun} onChange={(e) => degis({ ileriGun: Number(e.target.value) || 0 })} />
        </label>
        <label>
          <span>En geç ne zaman alınabilir</span>
          <select value={a.minOncedenDk} onChange={(e) => degis({ minOncedenDk: Number(e.target.value) })}>
            {ONCEDEN.map(([d, e]) => (
              <option key={d} value={d}>
                {e}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <fieldset className="pnl-grup">
        <legend>Tatil ve kapalı günler</legend>
        <p className="pnl-soluk pnl-kucuk">Bu tarihlerde sitede gün seçilemez. Geçmiş tarihler kaydederken silinir.</p>
        {tatiller.length > 0 && (
          <div className="pnl-tatiller">
            <p className="pnl-kucuk">
              <b>Yaklaşan resmi tatiller</b> <span className="pnl-soluk">— tek dokunuşla kapatın (sonra &quot;Ayarları kaydet&quot;)</span>
            </p>
            <ul>
              {tatiller.map((t) => {
                const gunler = tatilGunleri(t).filter((g) => g >= bugun);
                const kapali = gunler.every((g) => a.kapaliTarihler.includes(g));
                return (
                  <li key={t.tarih + t.ad}>
                    <span>
                      <b>{t.ad}</b>
                      {t.yarim && <span className="pnl-soluk"> (yarım gün)</span>}
                      <small className="pnl-soluk">
                        {" "}
                        {uzunTarih(gunler[0])}
                        {gunler.length > 1 ? ` – ${uzunTarih(gunler[gunler.length - 1])}` : ""}
                      </small>
                    </span>
                    <button
                      type="button"
                      className={"pnl-cip" + (kapali ? " pnl-cip-secili" : "")}
                      aria-pressed={kapali}
                      onClick={() => (kapali ? tatilCikar(gunler) : tatilEkle(gunler))}
                    >
                      {kapali ? "Kapalı ✓" : gunler.length > 1 ? `${gunler.length} günü kapat` : "Kapat"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="pnl-tarih-ekle">
          <input type="date" min={bugun} value={yeniTarih} onChange={(e) => setYeniTarih(e.target.value)} aria-label="Kapalı gün" />
          <button
            type="button"
            className="pnl-btn"
            disabled={!yeniTarih || a.kapaliTarihler.includes(yeniTarih)}
            onClick={() => {
              degis({ kapaliTarihler: [...a.kapaliTarihler, yeniTarih].sort() });
              setYeniTarih("");
            }}
          >
            Ekle
          </button>
        </div>
        {a.kapaliTarihler.length > 0 && (
          <ul className="pnl-cipler">
            {a.kapaliTarihler.map((t) => (
              <li key={t}>
                <span>{uzunTarih(t)}</span>
                <button
                  type="button"
                  className="pnl-ikon-btn"
                  aria-label={`${uzunTarih(t)} kaldır`}
                  onClick={() => degis({ kapaliTarihler: a.kapaliTarihler.filter((x) => x !== t) })}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <Etkilenenler
        liste={etkilenen}
        icerik={icerik}
        tanim={tanim}
        baslik={`Kapalı günlerde ${etkilenen.length} ${tanim.kayitAdi} var:`}
        aciklama="Bu randevular iptal edilmez. Müşteriye haber verip Randevular sekmesinden iptal edin ya da başka güne alın."
      />
      {hata && (
        <p className="pnl-hata" role="alert">
          {hata}
        </p>
      )}
      <div className="pnl-kaydet-cubuk">
        <span className="pnl-soluk">{degisti ? "Kaydedilmemiş değişiklik var" : "Kayıtlı"}</span>
        <button type="button" className="pnl-btn pnl-btn-ana" disabled={bekle || !degisti} onClick={gonder}>
          {bekle ? "Kaydediliyor…" : "Ayarları kaydet"}
        </button>
      </div>
    </section>
  );
}
