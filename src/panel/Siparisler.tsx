"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Icerik, Kategori, Siparis, SiparisDurum } from "../tipler";
import { isoTarih } from "../lib/bicim";
import { istanbulSimdi } from "../lib/zaman";
import { telHref, uzunTarih, waMusteri } from "../lib/bicim";
import { hataMesaji } from "../lib/donustur";

const DURUMLAR: [SiparisDurum, string][] = [
  ["yeni", "Yeni"],
  ["hazirlaniyor", "Hazırlanıyor"],
  ["tamamlandi", "Teslim edildi"],
  ["iptal", "İptal"],
];
const AD = Object.fromEntries(DURUMLAR) as Record<SiparisDurum, string>;

type Filtre = "acik" | "gunluk" | "ilan" | "tamamlandi" | "iptal";

/** İlan talebinde hangi ilan (detay "İlan" alanı) */
const ilanAdi = (s: Siparis) => s.detay["İlan"] || "İlan belirtilmemiş";

export default function Siparisler({
  liste,
  icerik,
  sonYenileme,
  yenile,
  guncelle,
  gorulduYap,
  kategori,
}: {
  kategori: Kategori;
  liste: Siparis[];
  icerik: Icerik;
  sonYenileme: Date | null;
  yenile: () => Promise<void>;
  guncelle: (id: string, alanlar: Partial<Pick<Siparis, "durum" | "goruldu" | "isletme_notu">>) => Promise<void>;
  gorulduYap: (idler: string[]) => Promise<void>;
}) {
  const emlak = kategori === "emlak";
  const teslimli = kategori === "pastane" || kategori === "firin";
  const kapasite = Number(icerik.siparisKapasite) || 0;
  const [filtre, setFiltre] = useState<Filtre>("acik");
  const bugun = isoTarih(istanbulSimdi());
  const [hata, setHata] = useState("");
  const [islem, setIslem] = useState<string | null>(null);
  const yeniler = useRef<Set<string>>(new Set());
  liste.forEach((s) => !s.goruldu && yeniler.current.add(s.id));

  useEffect(() => {
    const idler = liste.filter((s) => !s.goruldu).map((s) => s.id);
    if (!idler.length) return;
    const t = window.setTimeout(() => gorulduYap(idler).catch(() => {}), 2000);
    return () => window.clearTimeout(t);
  }, [liste, gorulduYap]);

  const gorunen = useMemo(
    () =>
      liste.filter((s) =>
        filtre === "acik" || filtre === "ilan"
          ? s.durum === "yeni" || s.durum === "hazirlaniyor"
          : filtre === "gunluk"
            ? s.durum !== "iptal" && !!s.teslim_tarihi && s.teslim_tarihi >= bugun
            : s.durum === filtre,
      ),
    [liste, filtre, bugun],
  );

  /** Günlük görünüm (teslim gününe göre) ya da ilan bazlı gruplar */
  const gruplar = useMemo(() => {
    if (filtre !== "gunluk" && filtre !== "ilan") return null;
    const m = new Map<string, Siparis[]>();
    for (const s of gorunen) {
      const k = filtre === "gunluk" ? s.teslim_tarihi! : ilanAdi(s);
      m.set(k, [...(m.get(k) || []), s]);
    }
    const g = [...m.entries()];
    return filtre === "gunluk" ? g.sort(([a], [b]) => a.localeCompare(b)) : g.sort((a, b) => b[1].length - a[1].length);
  }, [gorunen, filtre]);

  const degistir = async (s: Siparis, durum: SiparisDurum) => {
    if (durum === "iptal" && !confirm(`${s.musteri_ad} siparişi iptal edilsin mi?`)) return;
    setHata("");
    setIslem(s.id);
    try {
      await guncelle(s.id, { durum });
    } catch (e) {
      setHata(hataMesaji(e, { panel: true }));
    } finally {
      setIslem(null);
    }
  };

  const mesaj = (s: Siparis) => {
    if (emlak)
      return s.durum === "iptal"
        ? `Merhaba ${s.musteri_ad}, ${ilanAdi(s)} ilanımız artık müsait değil. Benzer ilanlarımızı göndermemi ister misiniz? — ${icerik.ad}`
        : `Merhaba ${s.musteri_ad}, ${ilanAdi(s)} ilanımızla ilgili talebinizi aldık. Size uygun bir zamanda görüşelim. — ${icerik.ad}`;
    const ne = Object.entries(s.detay).find(([k]) => !k.startsWith("_"))?.[1] || "siparişiniz";
    const ne2 = s.teslim_tarihi ? ` (${uzunTarih(s.teslim_tarihi)})` : "";
    if (s.durum === "hazirlaniyor") return `Merhaba ${s.musteri_ad}, ${ne}${ne2} siparişinizi aldık, hazırlıyoruz. — ${icerik.ad}`;
    if (s.durum === "tamamlandi") return `Merhaba ${s.musteri_ad}, siparişiniz teslim edildi. Bizi tercih ettiğiniz için teşekkürler! — ${icerik.ad}`;
    if (s.durum === "iptal") return `Merhaba ${s.musteri_ad}, ${ne}${ne2} siparişinizi maalesef karşılayamıyoruz. — ${icerik.ad}`;
    return `Merhaba ${s.musteri_ad}, ${ne}${ne2} siparişiniz bize ulaştı. Fiyat ve teslimatı onaylamak için yazıyorum. — ${icerik.ad}`;
  };

  return (
    <section className="pnl-bolum" aria-labelledby="pnl-s-bas">
      <div className="pnl-bolum-bas">
        <h2 id="pnl-s-bas">{emlak ? "İlan talepleri" : "Siparişler"}</h2>
        <button type="button" className="pnl-btn" onClick={() => yenile()}>
          Yenile
        </button>
      </div>
      <p className="pnl-soluk pnl-kucuk">
        Liste kendiliğinden her dakika yenilenir.
        {sonYenileme && ` Son kontrol ${sonYenileme.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}.`}
      </p>
      <div className="pnl-filtreler" role="group" aria-label="Filtre">
        {(
          [
            [emlak ? ["acik", "Açık talepler"] : ["acik", "Açık siparişler"]],
            teslimli ? [["gunluk", "Günlük görünüm"]] : [],
            emlak ? [["ilan", "İlan bazlı"]] : [],
            [["tamamlandi", emlak ? "Sonuçlanan" : "Teslim edilen"], ["iptal", "İptal"]],
          ] as [Filtre, string][][]
        ).flat().map(([f, ad]) => (
          <button key={f} type="button" className="pnl-cip" aria-pressed={filtre === f} onClick={() => setFiltre(f)}>
            {ad}
          </button>
        ))}
      </div>
      {hata && (
        <p className="pnl-hata" role="alert">
          {hata}
        </p>
      )}
      {gorunen.length === 0 && (
        <p className="pnl-bos">
          {emlak ? "Bu filtrede talep yok. Bir ilandan \"İlgileniyorum\" formu gelince burada görünür." : "Bu filtrede sipariş yok. Siteden yeni sipariş gelince burada görünür."}
        </p>
      )}
      {filtre === "gunluk" && (
        <p className="pnl-soluk pnl-kucuk">
          {kapasite
            ? `Günlük kapasite: ${kapasite} sipariş (Bilgiler sekmesinden değişir). Dolan gün sitede seçilemez.`
            : "Günlük kapasite yazılmamış (Bilgiler sekmesi): her güne sınırsız sipariş alınır."}
        </p>
      )}
      {gruplar ? (
        gruplar.map(([k, l]) => (
          <div className="pnl-gun" key={k}>
            <h3 className="pnl-gun-bas">
              {filtre === "gunluk" ? (k === bugun ? "Bugün, " : "") + uzunTarih(k) : k}
              <span className={"pnl-soluk" + (kapasite && filtre === "gunluk" && l.length >= kapasite ? " pnl-dolu" : "")}>
                {" "}
                · {l.length}
                {filtre === "gunluk" && kapasite ? ` / ${kapasite}` : ""} {emlak ? "talep" : "sipariş"}
                {filtre === "gunluk" && kapasite && l.length >= kapasite ? " · dolu" : ""}
              </span>
            </h3>
            <ul className="pnl-liste-kisa">
              {l.map((s) => (
                <li key={s.id}>
                  <b>{s.musteri_ad}</b> <a href={telHref(s.telefon)}>{s.telefon}</a>
                  <span className="pnl-soluk">
                    {" "}
                    · {AD[s.durum]}
                    {Object.entries(s.detay)
                      .filter(([d]) => !d.startsWith("_") && d !== "İlan")
                      .slice(0, 3)
                      .map(([, v]) => " · " + v)
                      .join("")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
      <ul className="pnl-kartlar">
        {gorunen.map((s) => (
          <li key={s.id} className={"pnl-kart pnl-siparis pnl-sdurum-" + s.durum}>
            <div className="pnl-kart-govde">
              <p className="pnl-kart-ad">
                {s.musteri_ad}
                {yeniler.current.has(s.id) && <span className="pnl-yeni">Yeni</span>}
                <span className="pnl-durum">{AD[s.durum]}</span>
              </p>
              <p>
                <a href={telHref(s.telefon)}>{s.telefon}</a>
                <span className="pnl-soluk">
                  {" "}
                  · {new Date(s.created_at).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
              </p>
              {s.teslim_tarihi && (
                <p>
                  <span className="pnl-soluk">Teslim:</span> <b>{uzunTarih(s.teslim_tarihi)}</b>
                </p>
              )}
              <dl className="pnl-detay">
                {/* "_" ile başlayan alanlar sistem kaydıdır (ör. KVKK metin sürümü), gösterilmez */}
                {Object.entries(s.detay).filter(([k]) => !k.startsWith("_")).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="pnl-kart-aksiyon">
                <label className="pnl-durum-sec">
                  <span className="pnl-soluk">Durum</span>
                  <select value={s.durum} disabled={islem === s.id} onChange={(e) => degistir(s, e.target.value as SiparisDurum)}>
                    {DURUMLAR.map(([d, ad]) => (
                      <option key={d} value={d}>
                        {ad}
                      </option>
                    ))}
                  </select>
                </label>
                <a className="pnl-btn pnl-btn-wa" href={waMusteri(s.telefon, mesaj(s))} target="_blank" rel="noopener">
                  WhatsApp&apos;tan yaz
                </a>
              </div>
            </div>
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}
