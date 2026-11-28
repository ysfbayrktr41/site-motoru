"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RandevuTanim } from "../kategoriler";
import type { Icerik, Oge, Personel, Randevu, RandevuDurum, SeciliHizmet } from "../tipler";
import Hatirlatma from "./Hatirlatma";
import { isoTarih, sureYazi, telHref, uzunTarih, waMusteri } from "../lib/bicim";
import { hataMesaji } from "../lib/donustur";
import type { DisardaNeden } from "../lib/etki";
import { randevuIptalLinki } from "../bilesenler/ortak";
import Etkilenenler from "./Etkilenenler";
import { istanbulSimdi } from "../lib/zaman";
import { fiyatGosterimiOku, listeYazi, toplamFiyat, toplamYazi } from "../lib/fiyat";

/** Kayıttaki hizmetler; eski kayıtlarda tek hizmet adı. Fiyat yoksa güncel listeden bulunur. */
function kalemler(r: Randevu, liste: Oge[]): SeciliHizmet[] {
  const l: SeciliHizmet[] = r.hizmetler?.length
    ? r.hizmetler
    : r.hizmet_ad
      ? [{ id: r.oge_id, ad: r.hizmet_ad, sure_dk: r.sure_dk }]
      : [];
  return l.map((h) => {
    if (h.fiyat != null) return h;
    const o = liste.find((x) => (h.id && x.id === h.id) || x.ad === h.ad || (x.no && `${x.no} · ${x.ad}` === h.ad));
    return o?.fiyat != null ? { ...h, fiyat: String(o.fiyat) } : h;
  });
}

type Filtre = "bekleyen" | "bugun" | "yaklasan" | "gecmis" | "iptal";

const DURUM_AD: Record<RandevuDurum, string> = { bekliyor: "Onay bekliyor", onaylandi: "Onaylandı", iptal: "İptal" };

export default function Randevular({
  liste: tumu,
  hizmetListesi = [],
  icerik,
  tanim,
  sonYenileme,
  yenile,
  guncelle,
  gorulduYap,
  disarida = [],
  personel = [],
}: {
  /** Personel bazlı randevu açıksa personel listesi (kaynak_no = personel.no) */
  personel?: Personel[];
  /** Çalışma saatleri / tatil yüzünden dışarıda kalan ileri tarihli randevular */
  disarida?: { r: Randevu; neden: DisardaNeden }[];
  liste: Randevu[];
  /** Fiyatı kayıtta olmayan eski randevular için güncel hizmet listesi */
  hizmetListesi?: Oge[];
  icerik: Icerik;
  tanim: RandevuTanim;
  sonYenileme: Date | null;
  yenile: () => Promise<void>;
  guncelle: (id: string, alanlar: Partial<Pick<Randevu, "durum" | "goruldu" | "isletme_notu">>) => Promise<void>;
  gorulduYap: (idler: string[]) => Promise<void>;
}) {
  // kapalı saat blokları burada değil, Takvim'de görünür
  const [kisi, setKisi] = useState<number | null>(null);
  const herkes = useMemo(() => tumu.filter((r) => r.kaynak !== "blok"), [tumu]);
  const liste = useMemo(() => (kisi === null ? herkes : herkes.filter((r) => (r.kaynak_no || 1) === kisi)), [herkes, kisi]);
  const personelAd = (r: Randevu) => personel.find((p) => p.no === (r.kaynak_no || 1))?.ad;
  const fiyatModu = fiyatGosterimiOku(icerik.fiyatGosterimi);
  const bugun = isoTarih(istanbulSimdi());
  const bekleyenSayi = liste.filter((r) => r.durum === "bekliyor" && r.tarih >= bugun).length;
  const [filtre, setFiltre] = useState<Filtre>(bekleyenSayi ? "bekleyen" : "yaklasan");
  // liste ilk kez dolduğunda onay bekleyen varsa onları göster
  const ilkYukleme = useRef(liste.length > 0);
  useEffect(() => {
    if (ilkYukleme.current || liste.length === 0) return;
    ilkYukleme.current = true;
    if (bekleyenSayi) setFiltre("bekleyen");
  }, [liste.length, bekleyenSayi]);
  const [islem, setIslem] = useState<string | null>(null);
  const [hata, setHata] = useState("");
  const [yenileniyor, setYenileniyor] = useState(false);

  // Bu oturumda "yeni" olarak gösterilecekler (görüldü yapılsa da vurgu kalır)
  const yeniler = useRef<Set<string>>(new Set());
  liste.forEach((r) => !r.goruldu && yeniler.current.add(r.id));

  useEffect(() => {
    const idler = liste.filter((r) => !r.goruldu).map((r) => r.id);
    if (!idler.length) return;
    const t = window.setTimeout(() => gorulduYap(idler).catch(() => {}), 2000);
    return () => window.clearTimeout(t);
  }, [liste, gorulduYap]);

  const gorunen = useMemo(() => {
    const f = liste.filter((r) => {
      switch (filtre) {
        case "bekleyen":
          return r.durum === "bekliyor" && r.tarih >= bugun;
        case "bugun":
          return r.tarih === bugun && r.durum !== "iptal";
        case "yaklasan":
          return r.tarih >= bugun && r.durum !== "iptal";
        case "gecmis":
          return r.tarih < bugun && r.durum !== "iptal";
        case "iptal":
          return r.durum === "iptal";
      }
    });
    return filtre === "gecmis" || filtre === "iptal" ? f.reverse() : f;
  }, [liste, filtre, bugun]);

  const gunlere = useMemo(() => {
    const m = new Map<string, Randevu[]>();
    gorunen.forEach((r) => m.set(r.tarih, [...(m.get(r.tarih) || []), r]));
    return Array.from(m.entries());
  }, [gorunen]);

  const yap = async (r: Randevu, durum: RandevuDurum) => {
    if (durum === "iptal" && !confirm(`${r.musteri_ad} – ${uzunTarih(r.tarih)} ${r.saat} iptal edilsin mi? Saat başkasına açılır.`)) return;
    setHata("");
    setIslem(r.id);
    try {
      await guncelle(r.id, { durum });
    } catch (e) {
      setHata(hataMesaji(e, { panel: true }).includes("randevu_cakisma_yok") ? "Bu saat başka bir kayıtla dolu; geri alınamaz." : hataMesaji(e, { panel: true }));
    } finally {
      setIslem(null);
    }
  };

  const waMesaj = (r: Randevu) => {
    const k = kalemler(r, hizmetListesi);
    const adlar = listeYazi(k.map((h) => h.ad));
    const ne = adlar ? ` (${adlar})` : "";
    const sure = k.length > 1 ? ` Toplam süre yaklaşık ${sureYazi(r.sure_dk)}.` : "";
    const zaman = `${uzunTarih(r.tarih)} saat ${r.saat}`;
    if (r.durum === "onaylandi")
      return (
        `Merhaba ${r.musteri_ad}, ${zaman}${ne} ${tanim.kayitIyelik} onaylandı.${sure} Görüşmek üzere! — ${icerik.ad}` +
        (r.kod ? `\nGelemeyecekseniz buradan iptal edebilirsiniz: ${randevuIptalLinki(r.kod)}` : "")
      );
    if (r.durum === "iptal")
      return `Merhaba ${r.musteri_ad}, ${zaman} için ${tanim.kayitAdi} talebinizi maalesef karşılayamıyoruz. Size uygun başka bir saat ayarlayalım mı? — ${icerik.ad}`;
    return `Merhaba ${r.musteri_ad}, ${zaman}${ne} için ${tanim.kayitAdi} talebinizi aldık. — ${icerik.ad}`;
  };

  const FILTRELER: [Filtre, string][] = [
    ["bekleyen", `Onay bekleyen${bekleyenSayi ? ` (${bekleyenSayi})` : ""}`],
    ["bugun", "Bugün"],
    ["yaklasan", "Yaklaşan"],
    ["gecmis", "Geçmiş 30 gün"],
    ["iptal", "İptal"],
  ];

  return (
    <section className="pnl-bolum" aria-labelledby="pnl-r-bas">
      <div className="pnl-bolum-bas">
        <h2 id="pnl-r-bas">{tanim.kayitAdi === "rezervasyon" ? "Rezervasyonlar" : "Randevular"}</h2>
        <button
          type="button"
          className="pnl-btn"
          disabled={yenileniyor}
          onClick={async () => {
            setYenileniyor(true);
            await yenile();
            setYenileniyor(false);
          }}
        >
          {yenileniyor ? "Yenileniyor…" : "Yenile"}
        </button>
      </div>
      <p className="pnl-soluk pnl-kucuk">
        Liste kendiliğinden her dakika yenilenir.
        {sonYenileme && ` Son kontrol ${sonYenileme.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}.`}
      </p>

      <div className="pnl-filtreler" role="group" aria-label="Filtre">
        {FILTRELER.map(([f, ad]) => (
          <button key={f} type="button" className="pnl-cip" aria-pressed={filtre === f} onClick={() => setFiltre(f)}>
            {ad}
          </button>
        ))}
      </div>

      {personel.length > 0 && (
        <div className="pnl-filtreler" role="group" aria-label="Personel">
          <button type="button" className="pnl-cip" aria-pressed={kisi === null} onClick={() => setKisi(null)}>
            Herkes
          </button>
          {personel.map((p) => (
            <button key={p.no} type="button" className="pnl-cip" aria-pressed={kisi === p.no} onClick={() => setKisi(p.no)}>
              {p.ad}
            </button>
          ))}
        </div>
      )}

      <Hatirlatma liste={liste} icerik={icerik} tanim={tanim} personel={personel} />

      <Etkilenenler
        liste={disarida}
        icerik={icerik}
        tanim={tanim}
        baslik={`${disarida.length} ${tanim.kayitAdi} çalışma saatleri ya da kapalı günler dışında kalıyor:`}
        aciklama="Müşteriye haber verip aşağıdan iptal edin ya da yeni saate alın."
      />

      {hata && (
        <p className="pnl-hata" role="alert">
          {hata}
        </p>
      )}

      {gunlere.length === 0 && (
        <p className="pnl-bos">
          {filtre === "bekleyen"
            ? "Onay bekleyen talep yok. Siteden yeni talep gelince burada görünür."
            : "Bu filtrede kayıt yok."}
        </p>
      )}

      {gunlere.map(([tarih, kayitlar]) => (
        <div className="pnl-gun" key={tarih}>
          <h3 className="pnl-gun-bas">
            {tarih === bugun ? "Bugün, " : ""}
            {uzunTarih(tarih)}
            <span className="pnl-soluk"> · {kayitlar.length} kayıt</span>
          </h3>
          <ul className="pnl-kartlar">
            {kayitlar.map((r) => {
              const k = kalemler(r, hizmetListesi);
              const toplam = toplamFiyat(k.map((h) => ({ fiyat: h.fiyat, fiyatTipi: h.fiyat_tipi })), fiyatModu, true);
              return (
              <li key={r.id} className={"pnl-kart pnl-durum-" + r.durum}>
                <div className="pnl-kart-saat">
                  <b>{r.saat}</b>
                  <span>{sureYazi(r.sure_dk)}</span>
                </div>
                <div className="pnl-kart-govde">
                  <p className="pnl-kart-ad">
                    {r.musteri_ad}
                    {yeniler.current.has(r.id) && <span className="pnl-yeni">Yeni</span>}
                    <span className={"pnl-durum pnl-durum-etiket-" + r.durum}>{DURUM_AD[r.durum]}</span>
                    {r.kaynak === "elle" && <span className="pnl-kaynak">Telefon / elle</span>}
                    {personelAd(r) && <span className="pnl-kaynak">{personelAd(r)}</span>}
                    {r.musteri_iptal_at && <span className="pnl-musteri-iptal">Müşteri iptal etti</span>}
                  </p>
                  {r.telefon && (
                    <p>
                      <a href={telHref(r.telefon)}>{r.telefon}</a>
                    </p>
                  )}
                  {k.length > 1 ? (
                    <>
                      <ul className="pnl-hizmetler">
                        {k.map((h, i) => (
                          <li key={(h.id || h.ad) + i}>
                            <span>{h.ad}</span>
                            <span className="pnl-soluk">{sureYazi(h.sure_dk)}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="pnl-toplam">
                        Toplam {sureYazi(r.sure_dk)}
                        {toplam && <> · {toplamYazi(toplam)}</>}
                        {r.kisi_sayisi ? ` · ${r.kisi_sayisi} kişi` : ""}
                      </p>
                    </>
                  ) : (
                    (k.length === 1 || !!r.kisi_sayisi) && (
                      <p>
                        {k[0]?.ad}
                        {k[0] && toplam ? <span className="pnl-soluk"> · {toplamYazi(toplam)}</span> : null}
                        {k[0] && r.kisi_sayisi ? " · " : ""}
                        {r.kisi_sayisi ? `${r.kisi_sayisi} kişi` : ""}
                      </p>
                    )
                  )}
                  {r.ek &&
                    Object.entries(r.ek).filter(([k]) => !k.startsWith("_")).map(([k, v]) => (
                      <p key={k}>
                        <span className="pnl-soluk">{k}:</span> {v}
                      </p>
                    ))}
                  {r.musteri_notu && <p className="pnl-not">“{r.musteri_notu}”</p>}
                  {r.kaynak === "elle" && r.isletme_notu && <p className="pnl-not">{r.isletme_notu}</p>}
                  <div className="pnl-kart-aksiyon">
                    {r.durum === "bekliyor" && (
                      <button type="button" className="pnl-btn pnl-btn-ana" disabled={islem === r.id} onClick={() => yap(r, "onaylandi")}>
                        Onayla
                      </button>
                    )}
                    {r.durum !== "iptal" ? (
                      <button type="button" className="pnl-btn" disabled={islem === r.id} onClick={() => yap(r, "iptal")}>
                        İptal et
                      </button>
                    ) : (
                      <button type="button" className="pnl-btn" disabled={islem === r.id} onClick={() => yap(r, "bekliyor")}>
                        Geri al
                      </button>
                    )}
                    {r.telefon && (
                      <a className="pnl-btn pnl-btn-wa" href={waMusteri(r.telefon, waMesaj(r))} target="_blank" rel="noopener">
                        {r.durum === "onaylandi" ? "Onay mesajı gönder" : r.durum === "iptal" ? "İptali bildir" : "WhatsApp'tan yaz"}
                      </a>
                    )}
                  </div>
                </div>
              </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
