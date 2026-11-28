import type { SiteConfig } from "../src/tipler";

/* Emlak ofisi örneği — ilanlar + yer gösterme randevusu */

const site: SiteConfig = {
  slug: "anahtar-gayrimenkul",
  kategori: "emlak",

  icerik: {
    ad: "Kartepe Anahtar Gayrimenkul",
    kisaAd: "Anahtar Gayrimenkul",
    slogan:
      "Kartepe ve İzmit'te satılık, kiralık daire, villa ve arsa. Mahalleyi bilen, tapuya kadar yanınızda olan ofis.",
    hakkimizda:
      "2011'den beri Kartepe'deyiz. Portföyümüzdeki her mülkü yerinde gördük, tapusunu kontrol ettik. Ekspertiz, kredi ve tapu işlemlerinde ücretsiz danışmanlık veriyoruz.",
    yetkiBelgeNo: "4100000",
    ozellikler: ["Yetki belgeli ofis", "Ücretsiz değerleme", "Kredi danışmanlığı", "Tapu sürecinde eşlik"],

    telefon: "0537 000 00 00",
    whatsapp: "905370000000",
    whatsappMesaj: "Merhaba, web sitenizden yazıyorum.",
    instagram: "https://instagram.com/ornek.hesap",

    adres: "Uzuntarla Mah. Örnek Cad. No:30/B",
    ilce: "Kartepe",
    il: "Kocaeli",
    haritaSorgu: "Uzuntarla, Kartepe, Kocaeli",

    puan: 4.9,
    yorumSayisi: 96,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },
  },

  saatler: ["09:00-19:00", "09:00-19:00", "09:00-19:00", "09:00-19:00", "09:00-19:00", "10:00-18:00", "Kapalı"],

  ogeler: {
    // tip: "Satılık" | "Kiralık". gorsel boşsa bina çizimi. link: sahibinden vb. (opsiyonel)
    ilan: [
      { no: "AG-118", tip: "Satılık", emlakTur: "Daire", ad: "Site içinde 3+1, havuzlu", mahalle: "Uzuntarla", fiyat: "4.250.000 ₺", oda: "3+1", m2: 145, kat: "2 / 5", ozellik: ["Havuz", "Otopark", "Asansör"] },
      { no: "AG-121", tip: "Kiralık", emlakTur: "Daire", ad: "Okula yakın eşyasız 2+1", mahalle: "Köseköy", fiyat: "17.500 ₺ / ay", oda: "2+1", m2: 95, kat: "3 / 4", ozellik: ["Doğalgaz", "Balkon"] },
      { no: "AG-097", tip: "Satılık", emlakTur: "Villa", ad: "Körfez manzaralı müstakil villa", mahalle: "Maşukiye", fiyat: "14.900.000 ₺", oda: "5+2", m2: 320, kat: "Tripleks", ozellik: ["Bahçe", "Şömine", "Manzara"] },
      { no: "AG-130", tip: "Satılık", emlakTur: "Arsa", ad: "İmarlı köşe arsa", mahalle: "Arslanbey", fiyat: "3.100.000 ₺", m2: 612, ozellik: ["Konut imarlı", "Yola cephe"] },
      { no: "AG-134", tip: "Kiralık", emlakTur: "Dükkan", ad: "Ana cadde üzeri dükkan", mahalle: "Uzuntarla", fiyat: "28.000 ₺ / ay", m2: 80, kat: "Zemin", ozellik: ["Vitrinli", "Depo"] },
      { no: "AG-126", tip: "Satılık", emlakTur: "Daire", ad: "Yeni binada 1+1 yatırımlık", mahalle: "Köseköy", fiyat: "2.150.000 ₺", oda: "1+1", m2: 62, kat: "4 / 6", ozellik: ["Sıfır bina", "Asansör"] },
    ],
  },

  // kapasite: aynı saatte kaç gösterim (danışman sayısı)
  randevu: { acik: true, slotDk: 60, kapasite: 2, varsayilanSureDk: 60, ileriGun: 21, minOncedenDk: 180, kapaliTarihler: [] },

  seo: {
    baslik: "Kartepe Anahtar Gayrimenkul | Kartepe Satılık ve Kiralık Daire, Villa, Arsa",
    aciklama:
      "Kartepe ve İzmit'te satılık ve kiralık daire, villa ve arsa ilanları. Online yer gösterme randevusu, ücretsiz değerleme, kredi ve tapu danışmanlığı.",
    schemaTur: "RealEstateAgent",
    siteAdresi: "",
  },
};

export default site;
