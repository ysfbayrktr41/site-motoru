"use client";

import { useState, type FormEvent } from "react";
import type { RandevuTanim } from "../kategoriler";
import type { Oge, Personel } from "../tipler";
import { GUNLER } from "../lib/bicim";
import { hataMesaji } from "../lib/donustur";
import { saatOku } from "../lib/saat";

/* "Personel" sekmesi: randevuda müşteri kişiyi seçebilir ya da "Fark etmez" der.
   Her kişinin kalıcı bir numarası (no) vardır; randevular bu numaraya bağlanır. */

type Taslak = Personel & { _saatAyri: boolean };

const taslakla = (l: Personel[]): Taslak[] => l.map((p) => ({ ...p, _saatAyri: !!p.saatler?.length }));

export default function PersonelDuzen({
  personel,
  hizmetler,
  isletmeSaatleri,
  tanim,
  kaydet,
}: {
  personel: Personel[];
  hizmetler: Oge[];
  isletmeSaatleri: string[];
  tanim: RandevuTanim;
  kaydet: (p: Personel[]) => Promise<void>;
}) {
  const [liste, setListe] = useState<Taslak[]>(() => taslakla(personel));
  const [bekle, setBekle] = useState(false);
  const [mesaj, setMesaj] = useState("");
  const g = (i: number, p: Partial<Taslak>) => setListe((l) => l.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const yeniNo = () => {
    for (let n = 1; n <= 50; n++) if (!liste.some((p) => p.no === n)) return n;
    return 0;
  };
  const adlar = hizmetler.map((h) => h.ad);

  const gonder = async (e: FormEvent) => {
    e.preventDefault();
    setMesaj("");
    const temiz: Personel[] = [];
    for (const p of liste) {
      const ad = p.ad.trim().slice(0, 60);
      if (!ad) return setMesaj("Her kişinin adı dolu olmalı.");
      const saatler = p._saatAyri ? (p.saatler || isletmeSaatleri).slice(0, 7).map((x) => x.trim() || "Kapalı") : undefined;
      if (saatler) {
        while (saatler.length < 7) saatler.push("Kapalı");
        const bozuk = saatler.findIndex((x) => x !== "Kapalı" && !saatOku(x));
        if (bozuk >= 0) return setMesaj(`${ad}: ${GUNLER[bozuk]} saatini "10:00-19:00" ya da "Kapalı" biçiminde yazın.`);
      }
      const h = (p.hizmetler || []).filter((x) => adlar.includes(x));
      temiz.push({
        no: p.no,
        ad,
        unvan: p.unvan?.trim().slice(0, 60) || undefined,
        hizmetler: h.length && h.length < adlar.length ? h : undefined,
        saatler,
      });
    }
    setBekle(true);
    try {
      await kaydet(temiz);
      setListe(taslakla(temiz));
      setMesaj(temiz.length ? "Personel kaydedildi. Randevu formunda kişi seçimi görünür." : "Personel listesi boş: randevular eskisi gibi kapasiteye göre alınır.");
    } catch (err) {
      setMesaj(hataMesaji(err, { panel: true }));
    } finally {
      setBekle(false);
    }
  };

  return (
    <form className="pnl-bolum" onSubmit={gonder} aria-labelledby="pnl-per-bas">
      <div className="pnl-bolum-bas">
        <h2 id="pnl-per-bas">Personel</h2>
      </div>
      <p className="pnl-soluk pnl-kucuk">
        Listeye kişi eklerseniz müşteri {tanim.kayitAdi} alırken &quot;Fark etmez&quot; ya da bir kişi seçer; boş saatler o kişinin
        takvimine göre hesaplanır. &quot;Fark etmez&quot; seçilirse o hizmeti yapan ve o saatte boş olan ilk kişiye yazılır. Liste
        boşsa sistem eskisi gibi &quot;aynı anda kaç müşteri&quot; ayarıyla çalışır. Takvimde saat kapatırken kişiyi seçebilirsiniz.
      </p>
      <ol className="pnl-yorumlar">
        {liste.map((p, i) => (
          <li key={p.no} className="pnl-yorum">
            <div className="pnl-ikili">
              <label>
                <span>Ad</span>
                <input type="text" maxLength={60} value={p.ad} onChange={(e) => g(i, { ad: e.target.value })} placeholder="Ör. Selin" />
              </label>
              <label>
                <span>Unvan (isteğe bağlı)</span>
                <input type="text" maxLength={60} value={p.unvan || ""} onChange={(e) => g(i, { unvan: e.target.value })} placeholder="Ör. Renk uzmanı" />
              </label>
            </div>
            {adlar.length > 0 && (
              <div className="pnl-alan" role="group" aria-label={`${p.ad || "Kişi"}: yaptığı hizmetler`}>
                <span>Yaptığı hizmetler <small className="pnl-soluk">— hiçbiri işaretli değilse hepsini yapar</small></span>
                <span className="pnl-coklu">
                  {adlar.map((a) => (
                    <label key={a} className="pnl-onay">
                      <input
                        type="checkbox"
                        checked={!!p.hizmetler?.includes(a)}
                        onChange={(e) =>
                          g(i, { hizmetler: e.target.checked ? [...(p.hizmetler || []), a] : (p.hizmetler || []).filter((x) => x !== a) })
                        }
                      />
                      <span>{a}</span>
                    </label>
                  ))}
                </span>
              </div>
            )}
            <label className="pnl-onay">
              <input
                type="checkbox"
                checked={p._saatAyri}
                onChange={(e) => g(i, { _saatAyri: e.target.checked, saatler: p.saatler?.length ? p.saatler : [...isletmeSaatleri] })}
              />
              <span>Çalışma saatleri işletmeninkinden farklı</span>
            </label>
            {p._saatAyri && (
              <div className="pnl-per-saatler">
                {GUNLER.map((gun, j) => (
                  <label key={gun}>
                    <span>{gun}</span>
                    <input
                      type="text"
                      value={(p.saatler || isletmeSaatleri)[j] || ""}
                      placeholder="10:00-19:00 / Kapalı"
                      onChange={(e) => {
                        const s = [...(p.saatler || isletmeSaatleri)];
                        s[j] = e.target.value;
                        g(i, { saatler: s });
                      }}
                    />
                  </label>
                ))}
              </div>
            )}
            <div className="pnl-yorum-alt">
              <span className="pnl-soluk pnl-kucuk">Takvim numarası: {p.no}</span>
              <button
                type="button"
                className="pnl-btn pnl-btn-sil"
                onClick={() => confirm(`${p.ad || "Bu kişi"} listeden çıkarılsın mı? Mevcut randevuları silinmez.`) && setListe((l) => l.filter((_, j) => j !== i))}
              >
                Çıkar
              </button>
            </div>
          </li>
        ))}
      </ol>
      <div className="pnl-kaydet-cubuk">
        <button
          type="button"
          className="pnl-btn"
          disabled={liste.length >= 20 || !yeniNo()}
          onClick={() => setListe((l) => [...l, { no: yeniNo(), ad: "", _saatAyri: false }])}
        >
          + Kişi ekle
        </button>
        {mesaj && <span className="pnl-soluk" role="status">{mesaj}</span>}
        <button type="submit" className="pnl-btn pnl-btn-ana" disabled={bekle}>
          {bekle ? "Kaydediliyor…" : "Personeli kaydet"}
        </button>
      </div>
    </form>
  );
}
