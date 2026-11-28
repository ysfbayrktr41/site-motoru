"use client";

import { useState, type FormEvent } from "react";
import { KATEGORILER, tanitimSerbest } from "../kategoriler";
import GorselAlani, { type GorselYukleyici } from "./GorselAlani";
import type { FiyatGosterimi, Icerik, Kategori } from "../tipler";
import { FIYAT_GOSTERIMLERI, fiyatGosterimiOku } from "../lib/fiyat";
import { hataMesaji } from "../lib/donustur";
import { rakam } from "../lib/bicim";

/* "Bilgiler" sekmesi: işletme adı, slogan, iletişim, adres, Google puanı ve kategoriye özel metinler */

type Tip = "metin" | "uzun" | "sayi" | "satirlar" | "ciftler" | "sozluk" | "gorsel";

interface Alan {
  yol: string; // "ad", "gorseller.hero", "pastaSecenek.kisi"
  etiket: string;
  tip: Tip;
  ipucu?: string;
  /** ciftler: nesne anahtarları */
  anahtarlar?: [string, string];
}

const GENEL: { baslik: string; alanlar: Alan[] }[] = [
  {
    baslik: "İşletme",
    alanlar: [
      { yol: "ad", etiket: "Tam ad", tip: "metin" },
      { yol: "kisaAd", etiket: "Kısa ad (büyük başlık)", tip: "metin" },
      { yol: "altBaslik", etiket: "Alt başlık", tip: "metin" },
      { yol: "slogan", etiket: "Slogan", tip: "uzun" },
      { yol: "hakkimizda", etiket: "Hakkımızda", tip: "uzun" },
      { yol: "ozellikler", etiket: "Öne çıkanlar", tip: "satirlar", ipucu: "Her satıra bir madde" },
    ],
  },
  {
    baslik: "İletişim",
    alanlar: [
      { yol: "telefon", etiket: "Telefon (ekranda görünen)", tip: "metin", ipucu: "0532 123 45 67" },
      { yol: "whatsapp", etiket: "WhatsApp numarası", tip: "metin", ipucu: "Başında 90, boşluksuz: 905321234567" },
      { yol: "whatsappMesaj", etiket: "WhatsApp hazır mesajı", tip: "uzun" },
      { yol: "instagram", etiket: "Instagram linki", tip: "metin", ipucu: "Boşsa gizlenir" },
    ],
  },
  {
    baslik: "Adres",
    alanlar: [
      { yol: "adres", etiket: "Adres", tip: "metin" },
      { yol: "ilce", etiket: "İlçe", tip: "metin" },
      { yol: "il", etiket: "İl", tip: "metin" },
      { yol: "haritaSorgu", etiket: "Haritada aranacak metin", tip: "metin", ipucu: "Google Haritalar'daki tam işletme adı en iyisi" },
    ],
  },
  {
    baslik: "Google ve görsel",
    alanlar: [
      { yol: "puan", etiket: "Google puanı", tip: "sayi", ipucu: "0 yazılırsa ya da Google profil linki boşsa rozet gizlenir" },
      { yol: "yorumSayisi", etiket: "Yorum sayısı", tip: "sayi" },
      { yol: "googleYorumLink", etiket: "Google profil linki", tip: "metin" },
      { yol: "gorseller.hero", etiket: "Kapak fotoğrafı", tip: "gorsel", ipucu: "Boşsa çizim görünür" },
    ],
  },
  {
    baslik: "Yasal bilgiler (KVKK)",
    alanlar: [
      { yol: "unvan", etiket: "Resmi unvan (veri sorumlusu)", tip: "metin", ipucu: "Vergi levhasındaki ad; şahıs işletmesinde ad soyad. Boşsa işletme adı yazılır." },
      { yol: "eposta", etiket: "E-posta", tip: "metin", ipucu: "KVKK başvuruları için; isteğe bağlı" },
      { yol: "kvkkSaklama", etiket: "Kayıtların saklama süresi", tip: "metin", ipucu: "Boşsa: talebin tarihinden itibaren 1 yıl" },
    ],
  },
];

function kategoriAlanlari(k: Kategori): Alan[] {
  const out: Alan[] = KATEGORILER[k].ekIcerikAlanlari.map((a) => ({ yol: a.k, etiket: a.etiket, tip: a.tip === "liste" ? "satirlar" : a.tip }));
  if (k === "terzi") out.push({ yol: "oneCikan", etiket: "Öne çıkan kutular", tip: "ciftler", anahtarlar: ["baslik", "metin"], ipucu: "Her satır: Başlık | Açıklama" });
  if (k === "kafe") out.push({ yol: "grupNotlari", etiket: "Menü kategorisi notları", tip: "sozluk", ipucu: "Her satır: Kategori | Not" });
  if (k === "pastane" || k === "firin") {
    out.push({ yol: "pastaSecenek.kisi", etiket: "Formdaki seçenekler: kişi / miktar", tip: "satirlar", ipucu: "Her satıra bir seçenek" });
    out.push({ yol: "pastaSecenek.tat", etiket: k === "firin" ? "Formdaki seçenekler: ürün" : "Formdaki seçenekler: iç tat", tip: "satirlar" });
    out.push({ yol: "pastaSecenek.tema", etiket: "Formdaki seçenekler: ne için", tip: "satirlar" });
  }
  if (k === "dis" || k === "veteriner") {
    out.push({ yol: "ekip", etiket: "Hekimler", tip: "ciftler", anahtarlar: ["ad", "unvan"], ipucu: "Her satır: Ad Soyad | Unvan" });
    out.push({
      yol: "icerikSorumlusu",
      etiket: "İçerikten sorumlu kişi",
      tip: "metin",
      ipucu: "Sitenin altında yazar (zorunlu), ör. \"Dt. Ayşe Kaya, Mesul Müdür\"",
    });
  }
  return out;
}

function oku(o: Record<string, unknown>, yol: string): unknown {
  return yol.split(".").reduce<unknown>((x, k) => (x == null ? x : (x as Record<string, unknown>)[k]), o);
}

function yaz(o: Record<string, unknown>, yol: string, v: unknown): Record<string, unknown> {
  const p = yol.split(".");
  const kopya = { ...o };
  let x: Record<string, unknown> = kopya;
  for (let i = 0; i < p.length - 1; i++) {
    x[p[i]] = { ...((x[p[i]] as Record<string, unknown>) || {}) };
    x = x[p[i]] as Record<string, unknown>;
  }
  if (v === "" || v === undefined || (Array.isArray(v) && v.length === 0)) delete x[p[p.length - 1]];
  else x[p[p.length - 1]] = v;
  return kopya;
}

/** Alan değerini düzenlenebilir yazıya çevirir */
function yaziya(a: Alan, v: unknown): string {
  if (v == null) return "";
  if (a.tip === "satirlar") return (v as string[]).join("\n");
  if (a.tip === "ciftler") return (v as Record<string, string>[]).map((x) => `${x[a.anahtarlar![0]] || ""} | ${x[a.anahtarlar![1]] || ""}`).join("\n");
  if (a.tip === "sozluk") return Object.entries(v as Record<string, string>).map(([k, d]) => `${k} | ${d}`).join("\n");
  return String(v);
}

function yazidan(a: Alan, s: string): unknown {
  const satirlar = s.split("\n").map((x) => x.trim()).filter(Boolean);
  if (a.tip === "satirlar") return satirlar;
  if (a.tip === "ciftler")
    return satirlar.map((x) => {
      const [b, ...m] = x.split("|");
      return { [a.anahtarlar![0]]: b.trim(), [a.anahtarlar![1]]: m.join("|").trim() };
    });
  if (a.tip === "sozluk")
    return Object.fromEntries(
      satirlar.map((x) => {
        const [b, ...m] = x.split("|");
        return [b.trim(), m.join("|").trim()];
      }),
    );
  if (a.tip === "sayi") return s.trim() === "" ? undefined : Number(s.replace(",", "."));
  return s.trim();
}

export default function IcerikDuzen({
  icerik,
  kategori,
  kaydet,
  yukle,
}: {
  icerik: Icerik;
  kategori: Kategori;
  kaydet: (yeni: Icerik) => Promise<void>;
  yukle?: GorselYukleyici;
}) {
  const gruplar = [...GENEL];
  const ozel = kategoriAlanlari(kategori);
  if (ozel.length) gruplar.push({ baslik: KATEGORILER[kategori].ad + " bölümleri", alanlar: ozel });

  const tumAlanlar = gruplar.flatMap((g) => g.alanlar);
  const [taslak, setTaslak] = useState<Record<string, string>>(() =>
    Object.fromEntries(tumAlanlar.map((a) => [a.yol, yaziya(a, oku(icerik as unknown as Record<string, unknown>, a.yol))])),
  );
  const [fiyatModu, setFiyatModu] = useState<FiyatGosterimi>(fiyatGosterimiOku(icerik.fiyatGosterimi));
  const [degisti, setDegisti] = useState(false);
  const saglik = kategori === "dis" || kategori === "veteriner";
  const kilitli = !tanitimSerbest(kategori);
  const [bekle, setBekle] = useState(false);
  const [hata, setHata] = useState("");

  const gonder = async (e: FormEvent) => {
    e.preventDefault();
    setHata("");
    if (!taslak.ad?.trim() || !taslak.kisaAd?.trim()) return setHata("Tam ad ve kısa ad boş bırakılamaz.");
    if (taslak.whatsapp && !/^90\d{10}$/.test(rakam(taslak.whatsapp)))
      return setHata("WhatsApp numarası 90 ile başlayıp 12 haneli olmalı: 905321234567");
    let yeni = { ...(icerik as unknown as Record<string, unknown>) };
    for (const a of tumAlanlar) yeni = yaz(yeni, a.yol, yazidan(a, taslak[a.yol] || ""));
    if (yeni.whatsapp) yeni.whatsapp = rakam(yeni.whatsapp);
    yeni.fiyatGosterimi = kilitli ? "gizle" : fiyatModu;
    if (saglik && !String(yeni.icerikSorumlusu || "").trim())
      return setHata("Sağlık sitelerinde \"İçerikten sorumlu kişi\" alanı zorunludur (sitenin altında görünür).");
    if (yeni.eposta && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(yeni.eposta))) return setHata("E-posta adresini kontrol edin.");
    setBekle(true);
    try {
      await kaydet(yeni as unknown as Icerik);
      setDegisti(false);
    } catch (err) {
      setHata(hataMesaji(err, { panel: true }));
    } finally {
      setBekle(false);
    }
  };

  return (
    <form className="pnl-bolum pnl-form" onSubmit={gonder}>
      <div className="pnl-bolum-bas">
        <h2>Bilgiler</h2>
      </div>
      <p className="pnl-soluk pnl-kucuk">
        Google&apos;da görünen başlık ve açıklama (SEO) build sırasında site.config.ts&apos;ten alınır; buradan değişmez.
      </p>
      {gruplar.map((g) => (
        <fieldset className="pnl-grup" key={g.baslik}>
          <legend>{g.baslik}</legend>
          {g.alanlar.map((a) =>
            a.tip === "gorsel" ? (
              <div key={a.yol} className="pnl-alan" role="group" aria-label={a.etiket}>
                <span>
                  {a.etiket}
                  {a.ipucu && <small className="pnl-soluk"> — {a.ipucu}</small>}
                </span>
                <GorselAlani
                  deger={taslak[a.yol] || ""}
                  etiket={a.etiket}
                  yukle={yukle}
                  degis={(v) => {
                    setTaslak((t) => ({ ...t, [a.yol]: v }));
                    setDegisti(true);
                  }}
                />
              </div>
            ) : (
            <label key={a.yol}>
              <span>
                {a.etiket}
                {a.ipucu && <small className="pnl-soluk"> — {a.ipucu}</small>}
              </span>
              {a.tip === "metin" || a.tip === "sayi" ? (
                <input
                  type={a.tip === "sayi" ? "number" : "text"}
                  step={a.tip === "sayi" ? "any" : undefined}
                  value={taslak[a.yol] || ""}
                  onChange={(e) => {
                    setTaslak({ ...taslak, [a.yol]: e.target.value });
                    setDegisti(true);
                  }}
                />
              ) : (
                <textarea
                  rows={a.tip === "uzun" ? 3 : 4}
                  value={taslak[a.yol] || ""}
                  onChange={(e) => {
                    setTaslak({ ...taslak, [a.yol]: e.target.value });
                    setDegisti(true);
                  }}
                />
              )}
            </label>
            ),
          )}
        </fieldset>
      ))}
      <fieldset className="pnl-grup">
        <legend>Fiyat gösterimi</legend>
        {kilitli && (
          <p className="pnl-uyari pnl-kucuk">
            Diş kliniği sitelerinde fiyat, indirim ve kampanya gösterilemez (Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme
            Faaliyetleri Hakkında Yönetmelik, 12.11.2025). Fiyatlar sitede hiç görünmez; panelde kendi kaydınız için kalır.
          </p>
        )}
        <div className="pnl-secenekler" role="radiogroup" aria-label="Fiyat gösterimi">
          {FIYAT_GOSTERIMLERI.filter((f) => !kilitli || f.deger === "gizle").map((f) => (
            <label key={f.deger} className="pnl-secenek">
              <input
                type="radio"
                name="fiyat-gosterimi"
                value={f.deger}
                checked={kilitli || fiyatModu === f.deger}
                onChange={() => {
                  setFiyatModu(f.deger);
                  setDegisti(true);
                }}
              />
              <span>
                {f.ad}
                <small className="pnl-soluk">Örnek: {f.ornek}</small>
              </span>
            </label>
          ))}
        </div>
        <p className="pnl-soluk pnl-kucuk">
          {saglik
            ? "Sağlık hizmetlerinde fiyatlı tanıtım meslek kurallarıyla kısıtlanabilir; emin değilseniz \"Gizle\" seçili kalsın."
            : kategori === "emlak"
              ? "İlan fiyatlarını da etkiler. Tek tek ilanlarda İlanlar sekmesinden değiştirebilirsiniz."
              : "Tek bir kalemde farklı göstermek için ilgili listede o satırın \"Fiyat gösterimi\" alanını değiştirin."}
        </p>
      </fieldset>
      {hata && (
        <p className="pnl-hata" role="alert">
          {hata}
        </p>
      )}
      <div className="pnl-kaydet-cubuk">
        <span className="pnl-soluk">{degisti ? "Kaydedilmemiş değişiklik var" : "Tüm değişiklikler kayıtlı"}</span>
        <button type="submit" className="pnl-btn pnl-btn-ana" disabled={bekle || !degisti}>
          {bekle ? "Kaydediliyor…" : "Bilgileri kaydet"}
        </button>
      </div>
    </form>
  );
}
