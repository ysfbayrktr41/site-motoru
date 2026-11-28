import type { SiteConfig } from "../src/tipler";

/* Terzi atölyesi örneği — fiyat sor (WhatsApp) + panelden açılıp kapanan prova randevusu */

const site: SiteConfig = {
  slug: "safiye-usta-terzi",
  kategori: "terzi",

  icerik: {
    ad: "Safiye Usta Terzi Atölyesi",
    kisaAd: "Safiye Usta",
    altBaslik: "Terzi atölyesi",
    slogan: "Paça, daraltma, fermuar, gelinlik ve abiye tadilatı. Kıyafetiniz size göre dikilsin; paça aynı gün hazır.",
    oneCikan: [
      { baslik: "Aynı gün paça", metin: "Öğleden önce bırakın, akşam alın." },
      { baslik: "Prova ile tadilat", metin: "Gelinlik ve abiyede iki prova ücretsiz." },
      { baslik: "Fermuar ve düğme", metin: "Çoğu işlem 1 saatte, siz beklerken." },
    ],

    telefon: "0538 000 00 00",
    whatsapp: "905380000000",
    whatsappMesaj: "Merhaba, tadilat için fiyat sormak istiyorum.",
    instagram: "",

    adres: "Bayramoğlu Mah. Örnek Sok. No:5",
    ilce: "Darıca",
    il: "Kocaeli",
    haritaSorgu: "Bayramoğlu, Darıca, Kocaeli",

    puan: 4.9,
    yorumSayisi: 143,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },
  },

  saatler: ["09:00-19:00", "09:00-19:00", "09:00-19:00", "09:00-19:00", "09:00-19:00", "09:00-17:00", "Kapalı"],

  ogeler: {
    hizmet: [
      { grup: "Pantolon & etek", ad: "Paça kısaltma", fiyat: 150, aciklama: "Aynı gün" },
      { grup: "Pantolon & etek", ad: "Kot paça (orijinal dikiş)", fiyat: 200 },
      { grup: "Pantolon & etek", ad: "Bel daraltma / genişletme", fiyat: 250 },
      { grup: "Pantolon & etek", ad: "Fermuar değişimi", fiyat: 180 },
      { grup: "Ceket & takım", ad: "Kol boyu kısaltma", fiyat: 350 },
      { grup: "Ceket & takım", ad: "Ceket yan daraltma", fiyat: 450 },
      { grup: "Ceket & takım", ad: "Astar değişimi", fiyat: 700 },
      { grup: "Elbise & gömlek", ad: "Elbise boy kısaltma", fiyat: 250 },
      { grup: "Elbise & gömlek", ad: "Gömlek daraltma", fiyat: 250 },
      { grup: "Gelinlik & abiye", ad: "Gelinlik tadilatı", fiyat: "1.500 ₺'den", sure: 60, aciklama: "Model ve işçiliğe göre, 2 prova dahil" },
      { grup: "Gelinlik & abiye", ad: "Abiye boy ve beden", fiyat: "600 ₺'den", sure: 45 },
      { grup: "Gelinlik & abiye", ad: "Kuyruk / askı ekleme", fiyat: "Fiyat sorun" },
      { grup: "Diğer", ad: "Mont fermuarı", fiyat: 300 },
      { grup: "Diğer", ad: "Perde dikimi (metre)", fiyat: 80 },
    ],
  },

  // Prova randevusu istemiyorsanız acik: false yapın (panelden de kapatılabilir)
  randevu: { acik: true, slotDk: 30, kapasite: 1, varsayilanSureDk: 30, ileriGun: 30, minOncedenDk: 120, kapaliTarihler: [] },

  seo: {
    baslik: "Safiye Usta Terzi Atölyesi | Darıca Terzi, Paça ve Gelinlik Tadilatı",
    aciklama:
      "Darıca'da terzi. Paça kısaltma, daraltma, fermuar değişimi, ceket ve takım tadilatı, gelinlik ve abiye tadilatı. Aynı gün paça, online prova randevusu.",
    schemaTur: "TailorShop",
    fiyatAraligi: "₺",
    siteAdresi: "",
  },
};

export default site;
