import type { SiteConfig } from "../src/tipler";

/* Fotoğrafçı / stüdyo örneği — portfolyo (kontakt baskı) + çekim randevusu */

const site: SiteConfig = {
  slug: "ikinci-kare-foto",
  kategori: "fotografci",

  icerik: {
    ad: "İkinci Kare Fotoğraf Stüdyosu",
    kisaAd: "İkinci Kare",
    altBaslik: "Fotoğraf stüdyosu",
    slogan: "Düğün, nişan, bebek ve ürün çekimleri. Işığı ayarlarız, siz sadece o anı yaşayın.",
    hakkimizda:
      "Stüdyomuz Gölcük sahilde; dış çekimleri Kocaeli genelinde yapıyoruz. Çekimden sonraki 10 gün içinde seçtiğiniz kareleri düzenleyip dijital olarak teslim ediyoruz.",

    telefon: "0530 000 00 00",
    whatsapp: "905300000000",
    whatsappMesaj: "Merhaba, çekim için bilgi almak istiyorum.",
    instagram: "https://instagram.com/ornek.hesap",

    adres: "Değirmendere Mah. Örnek Sok. No:9",
    ilce: "Gölcük",
    il: "Kocaeli",
    haritaSorgu: "Değirmendere, Gölcük, Kocaeli",

    puan: 4.9,
    yorumSayisi: 87,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },
  },

  saatler: ["10:00-19:00", "10:00-19:00", "10:00-19:00", "10:00-19:00", "10:00-19:00", "09:00-20:00", "09:00-20:00"],

  ogeler: {
    hizmet: [
      { grup: "Düğün & nişan", ad: "Dış çekim (2 saat)", fiyat: 6500, sure: 120, aciklama: "60 düzenlenmiş kare, 1 lokasyon" },
      { grup: "Düğün & nişan", ad: "Düğün günü (tam gün)", fiyat: "18.000 ₺'den", sure: 480, aciklama: "Hazırlık, tören, salon" },
      { grup: "Düğün & nişan", ad: "Nişan / söz çekimi", fiyat: 5000, sure: 180 },
      { grup: "Stüdyo", ad: "Vesikalık / biyometrik", fiyat: 250, sure: 15, aciklama: "4 baskı + dijital" },
      { grup: "Stüdyo", ad: "Aile portresi", fiyat: 2500, sure: 60, aciklama: "20 düzenlenmiş kare" },
      { grup: "Stüdyo", ad: "Bebek / yenidoğan", fiyat: 3500, sure: 120, aciklama: "Aksesuarlar stüdyodan" },
      { grup: "Ticari", ad: "Ürün fotoğrafı (10 ürün)", fiyat: 3000, sure: 120, aciklama: "Beyaz fon, e-ticarete hazır" },
      { grup: "Ticari", ad: "Mekân / menü çekimi", fiyat: "Fiyat sorun", sure: 180 },
    ],
    // gorsel: "/img/portfolyo/1.jpg" gibi. Boşsa renkli yer tutucu çizilir.
    galeri: [
      { ad: "Sahilde nişan", grup: "Düğün", renk: "#3F7F8C" },
      { ad: "Gelin hazırlığı", grup: "Düğün", renk: "#C9907A" },
      { ad: "Uyuyan bebek", grup: "Bebek", renk: "#E2C3A8" },
      { ad: "Zeytinyağı şişeleri", grup: "Ürün", renk: "#8C9A4B" },
      { ad: "Maşukiye ormanı", grup: "Düğün", renk: "#2F5D45" },
      { ad: "Aile portresi", grup: "Stüdyo", renk: "#6E5A7A" },
      { ad: "Seramik kupa", grup: "Ürün", renk: "#B5734A" },
      { ad: "İlk adımlar", grup: "Bebek", renk: "#D9A6A0" },
      { ad: "Gün batımı", grup: "Düğün", renk: "#D9823F" },
    ],
  },

  // Dış çekimler uzun sürdüğü için takvim saat başı, en az 1 gün önceden
  randevu: { acik: true, slotDk: 60, kapasite: 1, varsayilanSureDk: 60, ileriGun: 120, minOncedenDk: 1440, kapaliTarihler: [] },

  seo: {
    baslik: "İkinci Kare Fotoğraf Stüdyosu | Gölcük Düğün, Bebek ve Ürün Fotoğrafçısı",
    aciklama: "Gölcük'te fotoğraf stüdyosu. Düğün ve nişan dış çekimi, bebek, aile portresi, vesikalık ve ürün fotoğrafı. Online çekim randevusu.",
    schemaTur: "ProfessionalService",
    fiyatAraligi: "₺₺",
    siteAdresi: "",
  },
};

export default site;
