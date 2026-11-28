import type { SiteConfig } from "../src/tipler";

/* Restoran / ocakbaşı / köfteci örneği */

const site: SiteConfig = {
  slug: "kor-atesi-ocakbasi",
  kategori: "restoran",

  icerik: {
    ad: "Kor Ateşi Ocakbaşı",
    kisaAd: "Kor Ateşi",
    altBaslik: "Ocakbaşı & Köfte",
    slogan: "Meşe kömüründe pişen kebap, el yapımı köfte ve taş fırından lavaş. Öğle yemeğinden gece yarısına kadar.",
    ozellikler: ["Meşe kömürü", "Günlük taze et", "Paket servis", "Aile salonu"],
    paketServis: "Derince ve İzmit merkeze paket servis. Minimum sipariş 400 ₺.",

    telefon: "0535 000 00 00",
    whatsapp: "905350000000",
    whatsappMesaj: "Merhaba, web sitenizden yazıyorum.",
    instagram: "https://instagram.com/ornek.hesap",

    adres: "Çenedağ Mah. Örnek Cad. No:21",
    ilce: "Derince",
    il: "Kocaeli",
    haritaSorgu: "Çenedağ Mahallesi, Derince, Kocaeli",

    puan: 4.6,
    yorumSayisi: 1248,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },
  },

  saatler: ["11:30-23:30", "11:30-23:30", "11:30-23:30", "11:30-23:30", "11:30-00:30", "11:30-00:30", "12:00-23:30"],

  ogeler: {
    // aci: true → acılı işareti
    menu: [
      { grup: "Kebaplar", ad: "Adana kebap", fiyat: 420, aciklama: "Zırh kıyması, lavaş, közlenmiş biber-domates", aci: true },
      { grup: "Kebaplar", ad: "Urfa kebap", fiyat: 420 },
      { grup: "Kebaplar", ad: "Kuzu şiş", fiyat: 520 },
      { grup: "Kebaplar", ad: "Tavuk şiş", fiyat: 320 },
      { grup: "Kebaplar", ad: "Beyti sarma", fiyat: 480, aciklama: "Yoğurt ve tereyağlı sos" },
      { grup: "Kebaplar", ad: "Karışık ızgara (2 kişilik)", fiyat: 1350 },
      { grup: "Köfte", ad: "Izgara köfte", fiyat: 340, aciklama: "250 gr, piyaz ile" },
      { grup: "Köfte", ad: "Kaşarlı köfte", fiyat: 370 },
      { grup: "Köfte", ad: "Köfte ekmek", fiyat: 200 },
      { grup: "Fırından", ad: "Lahmacun", fiyat: 110 },
      { grup: "Fırından", ad: "Kıymalı pide", fiyat: 260 },
      { grup: "Fırından", ad: "Kaşarlı pide", fiyat: 240 },
      { grup: "Mezeler", ad: "Ezme", fiyat: 90, aci: true },
      { grup: "Mezeler", ad: "Haydari", fiyat: 90 },
      { grup: "Mezeler", ad: "Közlenmiş patlıcan salatası", fiyat: 110 },
      { grup: "Mezeler", ad: "Çoban salata", fiyat: 100 },
      { grup: "Tatlı & içecek", ad: "Künefe", fiyat: 200 },
      { grup: "Tatlı & içecek", ad: "Katmer", fiyat: 220 },
      { grup: "Tatlı & içecek", ad: "Ayran (köpüklü)", fiyat: 50 },
      { grup: "Tatlı & içecek", ad: "Şalgam", fiyat: 50 },
      { grup: "Tatlı & içecek", ad: "Meşrubat", fiyat: 60 },
    ],
  },

  randevu: { acik: true, slotDk: 30, kapasite: 10, varsayilanSureDk: 120, ileriGun: 30, minOncedenDk: 120, kapaliTarihler: [] },

  seo: {
    baslik: "Kor Ateşi Ocakbaşı | Derince Kebap, Köfte ve Paket Servis",
    aciklama:
      "Derince Çenedağ'da meşe kömüründe ocakbaşı. Adana, urfa, kuzu şiş, ızgara köfte ve lahmacun. Paket servis ve online masa rezervasyonu.",
    schemaTur: "Restaurant",
    fiyatAraligi: "₺₺",
    schemaEk: { servesCuisine: ["Türk mutfağı", "Kebap", "Izgara"], acceptsReservations: true },
    siteAdresi: "",
  },
};

export default site;
