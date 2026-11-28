import type { SiteConfig } from "../src/tipler";

/* Kuaför & güzellik salonu örneği (güzellik salonları da bu temayı kullanır) */

const site: SiteConfig = {
  // Supabase'deki sites.slug ile AYNI olmalı (küçük harf, rakam, tire)
  slug: "selin-ada-kuafor",
  kategori: "kuafor",

  icerik: {
    ad: "Selin Ada Kuaför & Güzellik",
    kisaAd: "Selin Ada",
    altBaslik: "Kuaför & Güzellik",
    slogan: "Saç, cilt ve tırnak bakımı tek adreste. Boş saati seçin, koltuğunuz sizi beklesin.",
    hakkimizda:
      "2014'ten beri Yahya Kaptan'dayız. Ekibimizin tamamı kadın; her müşteriye tek kullanımlık havlu ve sterilize edilmiş ekipmanla hizmet veriyoruz. Renklendirmede ve gelin saçında uzmanız.",
    ozellikler: ["Kadın çalışanlar", "Sterilize ekipman", "Kartla ödeme", "Gelin & nişan paketi"],

    telefon: "0532 000 00 00",
    whatsapp: "905320000000",
    whatsappMesaj: "Merhaba, web sitenizden ulaşıyorum. Randevu almak istiyorum.",
    instagram: "https://instagram.com/ornek.hesap",

    adres: "Yahya Kaptan Mah. Örnek Sok. No:12/A",
    ilce: "İzmit",
    il: "Kocaeli",
    haritaSorgu: "Yahya Kaptan Mahallesi, İzmit, Kocaeli",

    puan: 4.9,
    yorumSayisi: 214,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },
  },

  // Pazartesi → Pazar
  saatler: ["Kapalı", "10:00-20:00", "10:00-20:00", "10:00-20:00", "10:00-20:00", "09:30-20:30", "11:00-18:00"],

  ogeler: {
    hizmet: [
      { grup: "Saç", ad: "Kesim ve fön", fiyat: 450, sure: 45 },
      { grup: "Saç", ad: "Fön", fiyat: 250, sure: 30 },
      { grup: "Saç", ad: "Dip boya", fiyat: 900, sure: 60, aciklama: "Boya malzemesi dahil" },
      { grup: "Saç", ad: "Balyaj / ombre", fiyat: "2.500 ₺'den", sure: 180, aciklama: "Saç uzunluğuna göre değişir" },
      { grup: "Saç", ad: "Keratin bakımı", fiyat: 1800, sure: 120 },
      { grup: "Saç", ad: "Gelin saçı", fiyat: "Görüşelim", sure: 120, aciklama: "Prova dahil paket" },
      { grup: "El & ayak", ad: "Manikür", fiyat: 300, sure: 30 },
      { grup: "El & ayak", ad: "Kalıcı oje", fiyat: 450, sure: 45 },
      { grup: "El & ayak", ad: "Pedikür", fiyat: 400, sure: 45 },
      { grup: "Yüz & cilt", ad: "Kaş alma", fiyat: 120, sure: 15 },
      { grup: "Yüz & cilt", ad: "Kaş laminasyonu", fiyat: 600, sure: 45 },
      { grup: "Yüz & cilt", ad: "Cilt bakımı", fiyat: 1200, sure: 60, aciklama: "Cilt tipine göre maske dahil" },
    ],
  },

  randevu: {
    acik: true,
    slotDk: 15,
    kapasite: 2,
    varsayilanSureDk: 45,
    ileriGun: 30,
    minOncedenDk: 60,
    kapaliTarihler: [],
  },

  seo: {
    baslik: "Selin Ada Kuaför & Güzellik | İzmit Yahya Kaptan Kadın Kuaförü",
    aciklama:
      "İzmit Yahya Kaptan'da kadın kuaförü ve güzellik salonu. Saç kesimi, boya, keratin, manikür, kaş ve cilt bakımı. Online randevu.",
    schemaTur: "BeautySalon",
    fiyatAraligi: "₺₺",
    siteAdresi: "",
  },
};

export default site;
