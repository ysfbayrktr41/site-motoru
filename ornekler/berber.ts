import type { SiteConfig } from "../src/tipler";

/* Berber / erkek kuaförü örneği */

const site: SiteConfig = {
  slug: "kerem-usta-berber",
  kategori: "berber",

  icerik: {
    ad: "Kerem Usta Erkek Kuaförü",
    kisaAd: "Kerem Usta",
    altBaslik: "erkek kuaförü",
    slogan: "Saç, sakal, ustura. Gebze'de 12 yıldır aynı koltuk, aynı özen.",
    hakkimizda:
      "Mahallenin berberiyiz. Her tıraşta yeni jilet, sıcak havlu ve kolonya. Beklememek için sıranı siteden al; yürüyerek gelenleri de sıraya alıyoruz.",
    ozellikler: ["Her müşteriye yeni jilet", "Sıcak havlu", "Çocuk tıraşı", "Kartla ödeme"],

    telefon: "0533 000 00 00",
    whatsapp: "905330000000",
    whatsappMesaj: "Merhaba usta, tıraş için sıra almak istiyorum.",
    instagram: "",

    adres: "Hacı Halil Mah. Örnek Cad. No:45",
    ilce: "Gebze",
    il: "Kocaeli",
    haritaSorgu: "Hacı Halil Mahallesi, Gebze, Kocaeli",

    puan: 4.8,
    yorumSayisi: 167,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },
  },

  saatler: ["09:00-21:00", "09:00-21:00", "09:00-21:00", "09:00-21:00", "09:00-21:00", "08:30-22:00", "10:00-17:00"],

  ogeler: {
    // one: true olanlar tabelada büyük kutu olarak görünür
    hizmet: [
      { ad: "Saç kesimi", fiyat: 300, sure: 30, one: true },
      { ad: "Sakal tıraşı", fiyat: 150, sure: 20, one: true },
      { ad: "Saç + sakal", fiyat: 400, sure: 45, one: true },
      { ad: "Ustura ile tıraş", fiyat: 200, sure: 25, aciklama: "Sıcak havlu dahil" },
      { ad: "Çocuk tıraşı", fiyat: 200, sure: 20, aciklama: "12 yaş altı" },
      { ad: "Saç yıkama + fön", fiyat: 100, sure: 15 },
      { ad: "Yüz ağdası", fiyat: 100, sure: 10 },
      { ad: "Cilt bakımı (siyah maske)", fiyat: 250, sure: 25 },
      { ad: "Damat tıraşı", fiyat: "1.500 ₺", sure: 90, aciklama: "Saç, sakal, cilt bakımı, fön" },
    ],
  },

  randevu: { acik: true, slotDk: 15, kapasite: 2, varsayilanSureDk: 30, ileriGun: 14, minOncedenDk: 30, kapaliTarihler: [] },

  seo: {
    baslik: "Kerem Usta Erkek Kuaförü | Gebze Berber",
    aciklama: "Gebze Hacı Halil'de erkek kuaförü. Saç kesimi, sakal tıraşı, ustura, çocuk tıraşı. Online sıra alın, beklemeden tıraş olun.",
    schemaTur: "BarberShop",
    fiyatAraligi: "₺",
    siteAdresi: "",
  },
};

export default site;
