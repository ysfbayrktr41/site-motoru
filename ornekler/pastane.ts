import type { SiteConfig } from "../src/tipler";

/* Pastane / butik pasta örneği — randevu yok, sipariş formu var */

const site: SiteConfig = {
  slug: "pembe-firin-pastane",
  kategori: "pastane",

  icerik: {
    ad: "Pembe Fırın Pastane",
    kisaAd: "Pembe Fırın",
    slogan:
      "Sabah 7'de taze simit ve poğaça, gün boyu pasta ve tatlı. Doğum günü, nişan ve düğün için kişiye özel butik pasta.",
    ozelSiparisNotu:
      "Özel pasta siparişlerini en az 2 gün önceden alıyoruz. Gölcük ve Değirmendere'ye adrese teslim ediyoruz.",

    telefon: "0536 000 00 00",
    whatsapp: "905360000000",
    whatsappMesaj: "Merhaba, web sitenizden yazıyorum.",
    instagram: "https://instagram.com/ornek.hesap",

    adres: "Merkez Mah. Örnek Cad. No:7",
    ilce: "Gölcük",
    il: "Kocaeli",
    haritaSorgu: "Merkez Mahallesi, Gölcük, Kocaeli",

    puan: 4.8,
    yorumSayisi: 389,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },

    pastaSecenek: {
      kisi: ["6–8 kişilik", "10–12 kişilik", "15–20 kişilik", "25–30 kişilik", "Daha kalabalık"],
      tat: ["Çikolatalı", "Frambuazlı", "Muzlu", "Fıstıklı", "Karamelli", "Meyveli (mevsim)"],
      tema: ["Doğum günü", "Nişan / söz", "Düğün", "Baby shower", "Mezuniyet", "Kurumsal"],
    },
  },

  saatler: ["07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-21:00", "07:00-22:00", "08:00-21:00"],

  ogeler: {
    // renk: fotoğraf yokken çizilen dilimin rengi
    urun: [
      { ad: "Frambuazlı naked pasta", fiyat: "950 ₺ / 8 kişilik", aciklama: "Vanilyalı pandispanya, frambuaz, mascarpone", renk: "#E8657F" },
      { ad: "Fıstıklı rulo", fiyat: 420, aciklama: "Antep fıstığı kremalı, dilimlik", renk: "#9DBB6B" },
      { ad: "Belçika çikolatalı pasta", fiyat: "1.050 ₺ / 8 kişilik", aciklama: "Bitter ganaj, kakaolu pandispanya", renk: "#6B3B2A" },
      { ad: "Profiterol", fiyat: 180, aciklama: "Porsiyon", renk: "#8A5A3C" },
      { ad: "Kuru pasta (kg)", fiyat: 600, aciklama: "Tuzlu ve tatlı karışık", renk: "#E2B36A" },
      { ad: "Poğaça & açma", fiyat: 25, aciklama: "Adet. Sabah 7'den itibaren sıcak", renk: "#D9A35B" },
    ],
  },

  randevu: { acik: false, slotDk: 30, kapasite: 1, varsayilanSureDk: 30, ileriGun: 30, minOncedenDk: 60, kapaliTarihler: [] },

  seo: {
    baslik: "Pembe Fırın Pastane | Gölcük Butik Pasta ve Doğum Günü Pastası",
    aciklama:
      "Gölcük'te pastane ve fırın. Kişiye özel doğum günü, nişan ve düğün pastası, taze poğaça, kurabiye ve tatlılar. Online özel pasta siparişi.",
    schemaTur: "Bakery",
    fiyatAraligi: "₺₺",
    siteAdresi: "",
  },
};

export default site;
