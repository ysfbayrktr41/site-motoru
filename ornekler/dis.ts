import type { SiteConfig } from "../src/tipler";

/* Diş kliniği / muayenehane örneği — tedavi listesi + muayene randevusu
   DİKKAT: Sağlık hizmetlerinde reklam kuralları geçerlidir. "En iyi", "garantili",
   kampanya/indirim dili ve önce-sonra fotoğrafı kullanmayın. Fiyat yazmak istemezseniz
   fiyat alanını boş bırakın. */

const site: SiteConfig = {
  slug: "korfez-dis",
  kategori: "dis",

  icerik: {
    ad: "Körfez Ağız ve Diş Sağlığı Polikliniği",
    kisaAd: "Körfez Diş",
    altBaslik: "Ağız ve diş sağlığı polikliniği",
    slogan: "Muayene, dolgu, kanal tedavisi ve çocuk diş hekimliği. Randevulu çalışıyoruz; bekleme salonunda beklemezsiniz.",
    hakkimizda:
      "Polikliniğimizde iki diş hekimi ve iki tedavi ünitesiyle hizmet veriyoruz. Tüm aletler her hastadan sonra otoklavda sterilize edilir; tedavi planı ve ücret, muayeneden sonra yazılı olarak verilir.",
    ozellikler: ["Randevulu çalışma", "Otoklav sterilizasyon", "Çocuk hastalara ayrı saat", "Kartla ödeme"],
    ekip: [
      { ad: "Dt. Elif Arslan", unvan: "Diş hekimi" },
      { ad: "Dt. Burak Yıldız", unvan: "Diş hekimi, çocuk hastalar" },
    ],

    telefon: "0262 000 00 00",
    whatsapp: "905320000001",
    whatsappMesaj: "Merhaba, muayene randevusu almak istiyorum.",
    instagram: "",

    adres: "Ömerağa Mah. Örnek Cad. No:18 Kat:2",
    ilce: "İzmit",
    il: "Kocaeli",
    haritaSorgu: "Ömerağa Mahallesi, İzmit, Kocaeli",

    puan: 4.8,
    yorumSayisi: 152,
    googleYorumLink: "",
    gorseller: { hero: "", paylasim: "" },
    // Sağlık sitelerinde zorunlu: sitenin altında "Son güncelleme" ile birlikte görünür
    icerikSorumlusu: "Dt. Elif Arslan, Mesul Müdür",
    // KVKK aydınlatma metni: vergi levhasındaki unvan (boşsa işletme adı) ve isteğe bağlı e-posta
    unvan: "",
    eposta: "",
    // Sağlık hizmetlerinde fiyatlı tanıtım kısıtlanabilir: varsayılan "gizle" ("goster" | "baslayan" | "gizle")
    fiyatGosterimi: "gizle",
  },

  saatler: ["09:00-19:00", "09:00-19:00", "09:00-19:00", "09:00-19:00", "09:00-19:00", "09:00-14:00", "Kapalı"],

  ogeler: {
    hizmet: [
      { grup: "Muayene", ad: "Muayene ve tedavi planı", sure: 30, aciklama: "Gerekirse panoramik röntgen" },
      { grup: "Muayene", ad: "Diş taşı temizliği", sure: 45 },
      { grup: "Tedavi", ad: "Dolgu (kompozit)", sure: 45 },
      { grup: "Tedavi", ad: "Kanal tedavisi", sure: 60, aciklama: "Genellikle iki seans" },
      { grup: "Tedavi", ad: "Diş çekimi", sure: 30 },
      { grup: "Estetik", ad: "Diş beyazlatma (ofis tipi)", sure: 60 },
      { grup: "Çocuk", ad: "Çocuk muayenesi", sure: 30, aciklama: "Flor uygulaması dahil" },
      { grup: "Çocuk", ad: "Fissür örtücü", sure: 30 },
    ],
  },

  randevu: { acik: true, slotDk: 15, kapasite: 2, varsayilanSureDk: 30, ileriGun: 30, minOncedenDk: 120, kapaliTarihler: [] },

  seo: {
    baslik: "Körfez Diş | İzmit Ağız ve Diş Sağlığı Polikliniği",
    aciklama: "İzmit Ömerağa'da ağız ve diş sağlığı polikliniği. Muayene, dolgu, kanal tedavisi, diş taşı temizliği, çocuk diş hekimliği. Online randevu.",
    schemaTur: "Dentist",
    siteAdresi: "",
  },
};

export default site;
