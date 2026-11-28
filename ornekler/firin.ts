import type { SiteConfig } from "../src/tipler";

/* Fırın örneği — pastane temasının ekmek/simit varyantı, toplu sipariş formu */

const site: SiteConfig = {
  slug: "tas-firin-korfez",
  kategori: "firin",

  icerik: {
    ad: "Taş Fırın Körfez Ekmek Fırını",
    kisaAd: "Taş Fırın",
    slogan: "Ekşi mayalı somun, çıtır simit ve sabah 6'dan sıcak poğaça. Okul, düğün ve iş yeri için toplu sipariş.",
    ozelSiparisNotu:
      "Toplu siparişleri bir gün önceden alıyoruz. Körfez merkez, Hereke ve Yarımca'ya sabah teslim ediyoruz.",

    telefon: "0531 000 00 00",
    whatsapp: "905310000000",
    whatsappMesaj: "Merhaba, web sitenizden yazıyorum.",
    instagram: "",

    adres: "Kuzey Mah. Örnek Sok. No:14",
    ilce: "Körfez",
    il: "Kocaeli",
    haritaSorgu: "Kuzey Mahallesi, Körfez, Kocaeli",

    puan: 4.7,
    yorumSayisi: 241,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },

    siparisEtiket: { kisi: "Miktar", tat: "Ürün", tema: "Ne için?" },
    pastaSecenek: {
      kisi: ["10–25 adet", "25–50 adet", "50–100 adet", "100 adetten fazla"],
      tat: ["Simit", "Poğaça (karışık)", "Ekşi mayalı somun", "Tam buğday ekmeği", "Pide", "Karışık kahvaltılık"],
      tema: ["Okul / kreş", "İş yeri kahvaltısı", "Düğün / nişan", "Mevlit / hayır", "Diğer"],
    },
  },

  saatler: ["06:00-21:00", "06:00-21:00", "06:00-21:00", "06:00-21:00", "06:00-21:00", "06:00-21:00", "07:00-14:00"],

  ogeler: {
    urun: [
      { ad: "Ekşi mayalı köy somunu", fiyat: 85, aciklama: "750 gr, taş fırında", renk: "#B9773A" },
      { ad: "Susamlı simit", fiyat: 20, aciklama: "Adet, sabah 6'dan itibaren", renk: "#C98A4B" },
      { ad: "Tam buğday ekmeği", fiyat: 45, aciklama: "500 gr", renk: "#8C5A2E" },
      { ad: "Peynirli poğaça", fiyat: 22, aciklama: "Adet", renk: "#E0B36E" },
      { ad: "Ramazan pidesi", fiyat: 40, aciklama: "Sadece Ramazan ayında", renk: "#D19A55" },
      { ad: "Tereyağlı açma", fiyat: 22, aciklama: "Adet", renk: "#E8C27E" },
    ],
  },

  randevu: { acik: false, slotDk: 30, kapasite: 1, varsayilanSureDk: 30, ileriGun: 30, minOncedenDk: 60, kapaliTarihler: [] },

  seo: {
    baslik: "Taş Fırın Körfez | Ekşi Mayalı Ekmek, Simit ve Toplu Sipariş",
    aciklama: "Körfez'de taş fırın. Ekşi mayalı somun, simit, poğaça. Okul, iş yeri ve düğün için toplu sipariş; sabah teslimat.",
    schemaTur: "Bakery",
    fiyatAraligi: "₺",
    siteAdresi: "",
  },
};

export default site;
