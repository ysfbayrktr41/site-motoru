import type { SiteConfig } from "../src/tipler";

/* Veteriner kliniği örneği — hizmetler + muayene randevusu (hayvanın türü ve adı sorulur) */

const site: SiteConfig = {
  slug: "pati-veteriner",
  kategori: "veteriner",

  icerik: {
    ad: "Pati Veteriner Kliniği",
    kisaAd: "Pati Veteriner",
    altBaslik: "Kedi ve köpek kliniği",
    slogan: "Aşı, kontrol, kısırlaştırma ve tıraş. Randevunuzu alın, dostunuz beklemeden muayene olsun.",
    hakkimizda:
      "Kartepe'de 2016'dan beri kedi ve köpeklere bakıyoruz. Klinikte röntgen, kan tahlili ve ameliyathane bulunur; kedi ve köpekler için ayrı bekleme alanımız var.",
    ozellikler: ["Kedi ve köpek için ayrı bekleme", "Röntgen ve kan tahlili", "Mikroçip ve pasaport", "Kartla ödeme"],
    ekip: [
      { ad: "Vet. Hek. Deniz Kaya", unvan: "Kurucu hekim" },
      { ad: "Vet. Hek. Selin Aydın", unvan: "Cerrahi" },
    ],
    acilTelefon: "0532 000 00 02",

    telefon: "0262 000 00 01",
    whatsapp: "905320000002",
    whatsappMesaj: "Merhaba, muayene randevusu almak istiyorum.",
    instagram: "https://instagram.com/ornek.hesap",

    adres: "Ataevler Mah. Örnek Cad. No:41",
    ilce: "Kartepe",
    il: "Kocaeli",
    haritaSorgu: "Ataevler, Kartepe, Kocaeli",

    puan: 4.9,
    yorumSayisi: 318,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },
    // Sağlık sitelerinde zorunlu: sitenin altında "Son güncelleme" ile birlikte görünür
    icerikSorumlusu: "Vet. Hek. Deniz Kaya, Sorumlu Hekim",
    // KVKK aydınlatma metni: vergi levhasındaki unvan (boşsa işletme adı) ve isteğe bağlı e-posta
    unvan: "",
    eposta: "",
    // Sağlık hizmetlerinde fiyatlı tanıtım kısıtlanabilir: varsayılan "gizle" ("goster" | "baslayan" | "gizle")
    fiyatGosterimi: "gizle",
  },

  saatler: ["09:30-19:30", "09:30-19:30", "09:30-19:30", "09:30-19:30", "09:30-19:30", "10:00-17:00", "Kapalı"],

  ogeler: {
    hizmet: [
      { grup: "Muayene", ad: "Genel muayene", fiyat: 600, sure: 20 },
      { grup: "Muayene", ad: "Check-up (kan tahlili dahil)", fiyat: 1800, sure: 40 },
      { grup: "Aşı", ad: "Karma aşı (kedi / köpek)", fiyat: 750, sure: 20 },
      { grup: "Aşı", ad: "Kuduz aşısı", fiyat: 500, sure: 20 },
      { grup: "Aşı", ad: "İç-dış parazit uygulaması", fiyat: "450 ₺'den", sure: 20, aciklama: "Kiloya göre" },
      { grup: "Cerrahi", ad: "Kısırlaştırma (kedi)", fiyat: "3.500 ₺'den", sure: 60, aciklama: "Ön muayene gerekir" },
      { grup: "Cerrahi", ad: "Kısırlaştırma (köpek)", fiyat: "5.500 ₺'den", sure: 90, aciklama: "Kiloya göre" },
      { grup: "Bakım", ad: "Tıraş ve yıkama", fiyat: "800 ₺'den", sure: 60 },
      { grup: "Bakım", ad: "Mikroçip + pasaport", fiyat: 1200, sure: 20 },
    ],
  },

  randevu: { acik: true, slotDk: 20, kapasite: 2, varsayilanSureDk: 20, ileriGun: 21, minOncedenDk: 60, kapaliTarihler: [] },

  seo: {
    baslik: "Pati Veteriner Kliniği | Kartepe Veteriner, Aşı ve Kısırlaştırma",
    aciklama: "Kartepe'de kedi ve köpek veteriner kliniği. Aşı, check-up, kısırlaştırma, mikroçip, tıraş. Online muayene randevusu, acil telefon.",
    schemaTur: "VeterinaryCare",
    fiyatAraligi: "₺₺",
    siteAdresi: "",
  },
};

export default site;
