"use client";

import { useState } from "react";
import type { ListeTanim, OgeAlan } from "../kategoriler";
import type { Oge } from "../tipler";
import { fiyat, fiyatOku } from "../lib/bicim";
import { hataMesaji, yeniUuid } from "../lib/donustur";
import GorselAlani, { type GorselYukleyici } from "./GorselAlani";

/* Hizmet / menü / ürün / ilan / buket / galeri listesi düzenleyici */

type Satir = Oge & { _anahtar: string };

const anahtarla = (l: Oge[]): Satir[] => l.map((o) => ({ ...o, _anahtar: o.id || yeniUuid() }));

function AlanGirdi({ a, o, degis, yukle }: { a: OgeAlan; o: Satir; degis: (v: unknown) => void; yukle?: GorselYukleyici }) {
  const v = o[a.k];
  switch (a.tip) {
    case "gorsel":
      return <GorselAlani deger={(v as string) || ""} degis={(x) => degis(x || undefined)} yukle={yukle} etiket={a.etiket} />;
    case "bool":
      return <input type="checkbox" checked={!!v} onChange={(e) => degis(e.target.checked || undefined)} />;
    case "sayi":
      return (
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={v === undefined ? "" : String(v)}
          onChange={(e) => degis(e.target.value === "" ? undefined : Number(e.target.value))}
        />
      );
    case "uzun":
      return <textarea rows={2} value={(v as string) || ""} onChange={(e) => degis(e.target.value || undefined)} />;
    case "renk":
      return (
        <span className="pnl-renk">
          <input type="color" value={(v as string) || "#cccccc"} onChange={(e) => degis(e.target.value)} />
          <input type="text" value={(v as string) || ""} placeholder="#E8657F" onChange={(e) => degis(e.target.value || undefined)} />
        </span>
      );
    case "renkler": {
      const r = ((v as string[]) || []).slice(0, 3);
      while (r.length < 3) r.push("#e86a92");
      return (
        <span className="pnl-renk">
          {r.map((c, i) => (
            <input
              key={i}
              type="color"
              value={c}
              aria-label={`${i + 1}. renk`}
              onChange={(e) => {
                const y = [...r];
                y[i] = e.target.value;
                degis(y);
              }}
            />
          ))}
        </span>
      );
    }
    case "liste":
      return (
        <input
          type="text"
          value={((v as string[]) || []).join(", ")}
          onChange={(e) => {
            const l = e.target.value.split(",").map((x) => x.trim());
            degis(l.some(Boolean) ? l : undefined);
          }}
          onBlur={(e) => {
            const l = e.target.value.split(",").map((x) => x.trim()).filter(Boolean);
            degis(l.length ? l : undefined);
          }}
        />
      );
    case "coklu": {
      const secili = (v as string[]) || [];
      return (
        <span className="pnl-coklu">
          {a.secenekler?.map((s) => (
            <label key={s} className="pnl-onay">
              <input
                type="checkbox"
                checked={secili.includes(s)}
                onChange={(e) => {
                  const y = e.target.checked ? [...secili, s] : secili.filter((x) => x !== s);
                  degis(y.length ? a.secenekler!.filter((x) => y.includes(x)) : undefined);
                }}
              />
              <span>{s}</span>
            </label>
          ))}
        </span>
      );
    }
    case "secim":
      return (
        <select value={(v as string) || a.secenekler?.[0] || ""} onChange={(e) => degis(e.target.value || undefined)}>
          {a.secenekler?.map((s, i) => (
            <option key={s} value={s}>
              {a.etiketler?.[i] ?? s}
            </option>
          ))}
        </select>
      );
    case "fiyat":
    case "metin":
    default:
      return (
        <input
          type="text"
          value={v === undefined ? "" : String(v)}
          maxLength={a.k === "ad" ? 160 : 600}
          onChange={(e) => degis(e.target.value === "" ? undefined : e.target.value)}
        />
      );
  }
}

export default function ListeDuzen({
  tanim,
  ogeler,
  kaydet,
  yukle,
}: {
  tanim: ListeTanim;
  ogeler: Oge[];
  kaydet: (yeni: Oge[]) => Promise<Oge[]>;
  /** Fotoğraf yükleme (Storage). Yoksa yalnızca yol yazılır. */
  yukle?: GorselYukleyici;
}) {
  const [satirlar, setSatirlar] = useState<Satir[]>(() => anahtarla(ogeler));
  const [acik, setAcik] = useState<string | null>(null);
  const [degisti, setDegisti] = useState(false);
  const [bekle, setBekle] = useState(false);
  const [hata, setHata] = useState("");

  const guncelle = (i: number, k: keyof Oge, v: unknown) => {
    setSatirlar((l) => l.map((o, j) => (j === i ? { ...o, [k]: v } : o)));
    setDegisti(true);
  };
  const tasi = (i: number, y: number) => {
    setSatirlar((l) => {
      const j = i + y;
      if (j < 0 || j >= l.length) return l;
      const k = [...l];
      [k[i], k[j]] = [k[j], k[i]];
      return k;
    });
    setDegisti(true);
  };
  const sil = (i: number) => {
    if (!confirm(`"${satirlar[i].ad || "Bu " + tanim.tekil}" silinsin mi?`)) return;
    setSatirlar((l) => l.filter((_, j) => j !== i));
    setDegisti(true);
  };
  const ekle = () => {
    const onceki = satirlar[satirlar.length - 1];
    const y: Satir = { ad: "", _anahtar: yeniUuid(), grup: onceki?.grup };
    if (tanim.tur === "ilan") y.tip = "Satılık";
    setSatirlar((l) => [...l, y]);
    setAcik(y._anahtar);
    setDegisti(true);
  };

  const gonder = async () => {
    setHata("");
    for (const [i, o] of satirlar.entries()) {
      for (const a of tanim.alanlar) {
        if (a.zorunlu && (o[a.k] === undefined || String(o[a.k]).trim() === "")) {
          setAcik(o._anahtar);
          return setHata(`${i + 1}. satırda "${a.etiket}" boş bırakılamaz.`);
        }
      }
    }
    setBekle(true);
    try {
      const temiz: Oge[] = satirlar.map(({ _anahtar, ...o }) => {
        void _anahtar;
        const f = fiyatOku(o.fiyat);
        return { ...o, fiyat: f, ozellik: o.ozellik?.filter(Boolean) };
      });
      const kayitli = await kaydet(temiz);
      setSatirlar(anahtarla(kayitli));
      setDegisti(false);
    } catch (e) {
      setHata(hataMesaji(e, { panel: true }));
    } finally {
      setBekle(false);
    }
  };

  const ozet = (o: Oge) =>
    [
      o.grup,
      fiyat(o.fiyat) + (o.fiyatTipi === "gizli" ? " (gizli)" : o.fiyatTipi === "baslayan" ? " (…'den başlayan)" : ""),
      o.sure ? `${o.sure} dk` : "",
      o.tip,
      o.mahalle,
    ]
      .filter((x) => x && x.trim())
      .join(" · ");

  return (
    <section className="pnl-bolum" aria-labelledby="pnl-l-bas">
      <div className="pnl-bolum-bas">
        <h2 id="pnl-l-bas">{tanim.baslik}</h2>
        <button type="button" className="pnl-btn" onClick={ekle}>
          Yeni {tanim.tekil} ekle
        </button>
      </div>
      <p className="pnl-soluk pnl-kucuk">
        Satıra dokunarak düzenleyin, oklarla sıralayın. Değişiklikler &quot;Kaydet&quot;e basınca sitede görünür.
      </p>

      {satirlar.length === 0 && <p className="pnl-bos">Liste boş. &quot;Yeni {tanim.tekil} ekle&quot; ile başlayın.</p>}

      <ol className="pnl-liste">
        {satirlar.map((o, i) => {
          const duzenle = acik === o._anahtar;
          return (
            <li key={o._anahtar} className={"pnl-satir" + (duzenle ? " pnl-satir-acik" : "")}>
              <div className="pnl-satir-bas">
                <button
                  type="button"
                  className="pnl-satir-ac"
                  aria-expanded={duzenle}
                  onClick={() => setAcik(duzenle ? null : o._anahtar)}
                >
                  <b>{o.ad || <em className="pnl-soluk">Adsız {tanim.tekil}</em>}</b>
                  <span className="pnl-soluk">{ozet(o)}</span>
                </button>
                <span className="pnl-satir-araclar">
                  <button type="button" className="pnl-ikon-btn" onClick={() => tasi(i, -1)} disabled={i === 0} aria-label="Yukarı taşı">
                    ↑
                  </button>
                  <button
                    type="button"
                    className="pnl-ikon-btn"
                    onClick={() => tasi(i, 1)}
                    disabled={i === satirlar.length - 1}
                    aria-label="Aşağı taşı"
                  >
                    ↓
                  </button>
                </span>
              </div>
              {duzenle && (
                <div className="pnl-satir-form">
                  {tanim.alanlar.map((a) =>
                    a.tip === "gorsel" || a.tip === "coklu" ? (
                      // dosya seçme düğmesi kendi <label>'ını kullanır; iç içe label olmasın
                      <div key={String(a.k)} className="pnl-alan" role="group" aria-label={a.etiket}>
                        <span>
                          {a.etiket}
                          {a.ipucu && <small className="pnl-soluk"> — {a.ipucu}</small>}
                        </span>
                        <AlanGirdi a={a} o={o} degis={(v) => guncelle(i, a.k, v)} yukle={yukle} />
                      </div>
                    ) : (
                      <label key={String(a.k)} className={a.tip === "bool" ? "pnl-onay" : undefined}>
                        <span>
                          {a.etiket}
                          {a.zorunlu && " *"}
                          {a.ipucu && <small className="pnl-soluk"> — {a.ipucu}</small>}
                        </span>
                        <AlanGirdi a={a} o={o} degis={(v) => guncelle(i, a.k, v)} />
                      </label>
                    ),
                  )}
                  <button type="button" className="pnl-btn pnl-btn-sil" onClick={() => sil(i)}>
                    Bu satırı sil
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {hata && (
        <p className="pnl-hata" role="alert">
          {hata}
        </p>
      )}
      <div className="pnl-kaydet-cubuk">
        <span className="pnl-soluk">
          {satirlar.length} {tanim.tekil} · {degisti ? "kaydedilmemiş değişiklik var" : "kayıtlı"}
        </span>
        <button type="button" className="pnl-btn pnl-btn-ana" disabled={bekle || !degisti} onClick={gonder}>
          {bekle ? "Kaydediliyor…" : "Kaydet"}
        </button>
      </div>
    </section>
  );
}
