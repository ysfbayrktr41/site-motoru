import type { SiteConfig } from "../src/tipler";

/* Çiçekçi örneği — aynı gün teslimat geri sayımı, sipariş formu */

const site: SiteConfig = {
  slug: "sakayik-cicek",
  kategori: "cicekci",

  icerik: {
    ad: "Şakayık Çiçek Atölyesi",
    kisaAd: "Şakayık",
    altBaslik: "çiçek atölyesi",
    slogan: "Mevsimin taze çiçekleriyle elde hazırlanan buketler. İzmit içine aynı gün, kapıya teslim.",
    ayniGunSonSaat: "17:00",
    teslimatBolgesi: "İzmit merkez, Kartepe, Başiskele ve Derince",
    teslimatUcreti: "İzmit merkeze ücretsiz, diğer ilçelere 100 ₺",

    telefon: "0539 000 00 00",
    whatsapp: "905390000000",
    whatsappMesaj: "Merhaba, çiçek siparişi vermek istiyorum.",
    instagram: "https://instagram.com/ornek.hesap",

    adres: "Kozluk Mah. Örnek Sok. No:3",
    ilce: "İzmit",
    il: "Kocaeli",
    haritaSorgu: "Kozluk Mahallesi, İzmit, Kocaeli",

    puan: 4.9,
    yorumSayisi: 278,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },
  },

  saatler: ["08:30-20:30", "08:30-20:30", "08:30-20:30", "08:30-20:30", "08:30-20:30", "08:30-21:00", "10:00-18:00"],

  ogeler: {
    // renkler: fotoğraf yokken çizilen çiçeklerin renkleri
    buket: [
      { ad: "Pembe şakayık buketi", fiyat: 1450, aciklama: "7 şakayık, okaliptüs", renkler: ["#E86A92", "#F4A6BD", "#C2185B"] },
      { ad: "21 kırmızı gül", fiyat: 1650, aciklama: "Kraft kâğıt sargı", renkler: ["#B3122E", "#D7263D", "#8E0F24"] },
      { ad: "Mevsim buketi", fiyat: 850, aciklama: "Günün en taze çiçekleri", renkler: ["#F4B942", "#E86A92", "#7A5CFA"] },
      { ad: "Beyaz orkide (2 dal)", fiyat: 1200, aciklama: "Seramik saksıda", renkler: ["#FFFFFF", "#F3E8FF", "#E9D5FF"] },
      { ad: "Kutuda papatya", fiyat: 700, aciklama: "Yuvarlak kutu", renkler: ["#FFFFFF", "#FFE066", "#FFFFFF"] },
      { ad: "Açılış / tebrik çelengi", fiyat: "2.250 ₺'den", aciklama: "İki ayaklı, isim bantlı", renkler: ["#F4B942", "#D7263D", "#2F9E44"] },
    ],
  },

  randevu: { acik: false, slotDk: 30, kapasite: 1, varsayilanSureDk: 30, ileriGun: 30, minOncedenDk: 60, kapaliTarihler: [] },

  seo: {
    baslik: "Şakayık Çiçek Atölyesi | İzmit Çiçekçi, Aynı Gün Çiçek Teslimatı",
    aciklama:
      "İzmit'te çiçekçi. Gül, şakayık ve mevsim buketleri, kutuda çiçek, orkide. İzmit, Kartepe, Başiskele ve Derince'ye aynı gün teslimat. Online sipariş.",
    schemaTur: "Florist",
    fiyatAraligi: "₺₺",
    siteAdresi: "",
  },
};

export default site;
