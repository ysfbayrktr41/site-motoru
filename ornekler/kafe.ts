import type { SiteConfig } from "../src/tipler";

/* Kafe / kahvaltı / nargile örneği */

const site: SiteConfig = {
  slug: "mavi-cini-kafe",
  kategori: "kafe",

  icerik: {
    ad: "Mavi Çini Kafe & Kahvaltı",
    kisaAd: "Mavi Çini",
    altBaslik: "Kafe, serpme kahvaltı ve nargile",
    slogan: "Körfeze bakan bahçede serpme kahvaltı, demli çay ve akşamları nargile.",
    ozellikler: ["Deniz manzaralı bahçe", "Kapalı ve ısıtmalı salon", "Ücretsiz otopark", "Çocuk oyun alanı"],

    telefon: "0534 000 00 00",
    whatsapp: "905340000000",
    whatsappMesaj: "Merhaba, web sitenizden yazıyorum.",
    instagram: "https://instagram.com/ornek.hesap",

    adres: "Yeniköy Merkez Mah. Sahil Yolu No:8",
    ilce: "Başiskele",
    il: "Kocaeli",
    haritaSorgu: "Yeniköy, Başiskele, Kocaeli",

    puan: 4.7,
    yorumSayisi: 532,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },

    // Menü sekmesinin üstünde görünen notlar (kategori adı → not)
    grupNotlari: {
      Kahvaltı: "Hafta içi 09:00–14:00, hafta sonu 08:00–15:00",
      Nargile: "18 yaş altına servis yapılmaz",
    },
  },

  // Gece yarısını geçen saatler: "09:00-01:00"
  saatler: ["09:00-00:00", "09:00-00:00", "09:00-00:00", "09:00-00:00", "09:00-01:00", "08:00-01:00", "08:00-00:00"],

  ogeler: {
    menu: [
      { grup: "Kahvaltı", ad: "Serpme kahvaltı", fiyat: 650, aciklama: "Kişi başı. 30 çeşit, sınırsız çay", etiket: "En çok tercih edilen" },
      { grup: "Kahvaltı", ad: "Kahvaltı tabağı", fiyat: 380, aciklama: "Peynir çeşitleri, zeytin, domates, salatalık, bal-kaymak, yumurta" },
      { grup: "Kahvaltı", ad: "Menemen", fiyat: 190 },
      { grup: "Kahvaltı", ad: "Sucuklu yumurta", fiyat: 220 },
      { grup: "Kahvaltı", ad: "Gözleme", fiyat: 160, aciklama: "Peynirli, patatesli veya kıymalı" },
      { grup: "Sıcak içecekler", ad: "Çay (ince belli)", fiyat: 25 },
      { grup: "Sıcak içecekler", ad: "Fincan çay", fiyat: 45 },
      { grup: "Sıcak içecekler", ad: "Türk kahvesi", fiyat: 90 },
      { grup: "Sıcak içecekler", ad: "Latte", fiyat: 120 },
      { grup: "Sıcak içecekler", ad: "Salep", fiyat: 110, aciklama: "Kasım–Mart arası" },
      { grup: "Soğuk içecekler", ad: "Ev yapımı limonata", fiyat: 110 },
      { grup: "Soğuk içecekler", ad: "Taze portakal suyu", fiyat: 130 },
      { grup: "Soğuk içecekler", ad: "Soğuk kahve", fiyat: 140 },
      { grup: "Soğuk içecekler", ad: "Ayran", fiyat: 50 },
      { grup: "Tatlılar", ad: "San Sebastian", fiyat: 220 },
      { grup: "Tatlılar", ad: "Waffle", fiyat: 260, aciklama: "Muz, çilek, fındık kreması" },
      { grup: "Tatlılar", ad: "Sufle", fiyat: 200 },
      { grup: "Nargile", ad: "Nargile (klasik aromalar)", fiyat: 350 },
      { grup: "Nargile", ad: "Nargile (özel karışım)", fiyat: 420, aciklama: "Buzlu hortum dahil" },
    ],
  },

  // kapasite: rezervasyona ayrılan masa sayısı; her rezervasyon 2 saat yer tutar
  randevu: {
    acik: true,
    slotDk: 30,
    kapasite: 8,
    varsayilanSureDk: 120,
    ileriGun: 21,
    minOncedenDk: 120,
    kapaliTarihler: [],
    not: "Masalar 2 saatliğine ayrılır. 10 kişiden kalabalık gruplar için lütfen arayın.",
  },

  seo: {
    baslik: "Mavi Çini Kafe & Kahvaltı | Başiskele Serpme Kahvaltı ve Nargile",
    aciklama:
      "Başiskele Yeniköy sahilde serpme kahvaltı, kafe ve nargile. Deniz manzaralı bahçe, ücretsiz otopark. Hafta sonu kahvaltı için online yer ayırtın.",
    schemaTur: "CafeOrCoffeeShop",
    fiyatAraligi: "₺₺",
    siteAdresi: "",
  },
};

export default site;
