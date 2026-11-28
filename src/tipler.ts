/* =====================================================================
   Ortak veri tipleri. site.config.ts ve panel bu tipleri kullanır.
   ===================================================================== */

export type Kategori =
  | "kuafor"
  | "berber"
  | "kafe"
  | "restoran"
  | "pastane"
  | "firin"
  | "emlak"
  | "terzi"
  | "cicekci"
  | "fotografci"
  | "dis"
  | "veteriner";

/** Listelenen öğelerin türü (veritabanında items.tur) */
export type OgeTur = "hizmet" | "menu" | "urun" | "ilan" | "buket" | "galeri";

/** Fiyat: sayı yazılırsa "450 ₺" görünür; yazı olarak da girilebilir ("2.500 ₺'den") */
export type Fiyat = number | string;

/**
 * Site genelinde fiyat gösterimi:
 *  - "goster": fiyat olduğu gibi ("450 ₺")
 *  - "baslayan": "450 ₺'den başlayan"
 *  - "gizle": fiyat yazılmaz; yerine "Fiyat için yazın" (WhatsApp) görünür
 */
export type FiyatGosterimi = "goster" | "baslayan" | "gizle";

/** Tek öğede site ayarını geçersiz kılmak için (boşsa site ayarı geçerli) */
export type FiyatTipi = "sabit" | "baslayan" | "gizli";

/**
 * Hizmet, menü ürünü, vitrin ürünü, ilan, buket veya galeri karesi.
 * Her kategori bu alanların yalnızca bir kısmını kullanır.
 */
export interface Oge {
  id?: string;
  /** Grup / kategori başlığı (ör. "Saç", "Kahvaltı", "Düğün") */
  grup?: string;
  /** Ad / başlık */
  ad: string;
  fiyat?: Fiyat;
  /** Bu öğede fiyat nasıl gösterilsin (boşsa site ayarı: icerik.fiyatGosterimi) */
  fiyatTipi?: FiyatTipi;
  aciklama?: string;
  /** Süre (dakika). Randevu takviminde bu kadar yer kaplar. */
  sure?: number;
  /** berber: tabelada büyük göster */
  one?: boolean;
  /** restoran: acılı işareti */
  aci?: boolean;
  /** kafe: küçük etiket ("En çok tercih edilen") */
  etiket?: string;
  /** pastane/fırın/galeri: çizim rengi (görsel yoksa) */
  renk?: string;
  /** çiçekçi: çiçek renkleri (görsel yoksa) */
  renkler?: string[];
  /** fotoğraf yolu: "/img/urun.jpg" veya tam URL */
  gorsel?: string;
  /** emlak */
  no?: string;
  tip?: "Satılık" | "Kiralık";
  emlakTur?: string;
  mahalle?: string;
  oda?: string;
  m2?: number;
  kat?: string;
  ozellik?: string[];
  link?: string;
  /** menü (kafe, restoran, pastane, fırın): alerjenler (ALERJENLER listesinden) */
  alerjenler?: string[];
  /** menü: kalori (kcal, isteğe bağlı) */
  kalori?: number;
  /** pastane / fırın: siparişin en az kaç gün önceden verilmesi gerektiği */
  hazirlik?: number;
}

/** Personel bazlı randevu: randevudaki kaynak_no = personel.no */
export interface Personel {
  /** Kalıcı numara (1-50). Liste sırası değişse de aynı kalır; randevular buna bağlıdır. */
  no: number;
  ad: string;
  unvan?: string;
  /** Yaptığı hizmetlerin adları. Boşsa bütün hizmetleri yapar. */
  hizmetler?: string[];
  /** 7 satır (Pzt → Paz) "10:00-19:00" / "Kapalı". Boşsa işletmenin çalışma saatleri geçerli. */
  saatler?: string[];
}

/** Sitenin en üstünde görünen kampanya / duyuru bandı */
export interface Kampanya {
  acik: boolean;
  metin: string;
  link?: string;
  linkMetin?: string;
  /** "2026-12-01" — boşsa hemen başlar */
  bas?: string;
  /** "2026-12-31" — boşsa süresiz */
  bit?: string;
}

/** İşletmenin elle girdiği müşteri yorumu (sitede adın yalnızca baş harfleri görünür) */
export interface Yorum {
  ad: string;
  metin: string;
  /** "2026-11" ya da "2026-11-20" */
  tarih?: string;
  /** 1-5 (isteğe bağlı) */
  puan?: number;
}

export interface OneCikan {
  baslik: string;
  metin: string;
}

export interface EkipUyesi {
  ad: string;
  unvan?: string;
}

/** Sitedeki metin ve iletişim bilgileri. Panelden düzenlenebilir. */
export interface Icerik {
  ad: string;
  kisaAd: string;
  altBaslik?: string;
  slogan: string;
  hakkimizda?: string;
  ozellikler?: string[];

  telefon: string;
  /** Başında 90, boşluksuz: "905321234567" */
  whatsapp: string;
  whatsappMesaj?: string;
  instagram?: string;

  adres: string;
  ilce: string;
  il: string;
  haritaSorgu?: string;

  puan?: number;
  yorumSayisi?: number;
  googleYorumLink?: string;

  gorseller?: { hero?: string; paylasim?: string };

  /** KVKK aydınlatma metninde veri sorumlusu: resmi unvan (şahıs şirketinde ad soyad). Boşsa "ad". */
  unvan?: string;
  /** KVKK başvuruları ve iletişim için e-posta (isteğe bağlı) */
  eposta?: string;
  /** KVKK metnindeki saklama süresi, ör. "randevu tarihinden itibaren 1 yıl" (boşsa bu varsayılan) */
  kvkkSaklama?: string;
  /** Sağlık sitelerinde (diş, veteriner) zorunlu: içerikten sorumlu kişi, ör. "Dt. Ayşe Kaya (Mesul Müdür)" */
  icerikSorumlusu?: string;

  /** Fiyatlar sitede nasıl görünsün. Boşsa "goster". Panelden değiştirilebilir. */
  fiyatGosterimi?: FiyatGosterimi;

  /* --- kategoriye özel metinler --- */
  paketServis?: string; // restoran
  ozelSiparisNotu?: string; // pastane / fırın
  pastaSecenek?: { kisi?: string[]; tat?: string[]; tema?: string[] }; // pastane / fırın
  siparisEtiket?: { kisi?: string; tat?: string; tema?: string }; // fırın: "Miktar", "Ürün"...
  yetkiBelgeNo?: string; // emlak
  oneCikan?: OneCikan[]; // terzi
  ayniGunSonSaat?: string; // çiçekçi "17:00"
  teslimatBolgesi?: string; // çiçekçi
  teslimatUcreti?: string; // çiçekçi
  acilTelefon?: string; // veteriner
  ekip?: EkipUyesi[]; // diş kliniği, veteriner
  /** grup adı → açıklama notu (kafe menü sekmesi notları gibi) */
  grupNotlari?: Record<string, string>;

  /* --- panelden açılan ek modüller (hepsi isteğe bağlı) --- */
  /** Üst bant: kampanya / duyuru (sağlık kategorilerinde gösterilmez) */
  kampanya?: Kampanya;
  /** Müşteri yorumları (sağlık kategorilerinde gösterilmez) */
  yorumlar?: Yorum[];
  /** Personel bazlı randevu (kuaför, berber, güzellik, diş, veteriner, fotoğrafçı, terzi) */
  personel?: Personel[];
  /** Pastane / fırın: bir teslim gününe en fazla kaç sipariş (boş / 0: sınırsız) */
  siparisKapasite?: number;
}

/** SEO alanları build sırasında HTML'e yazılır (panelden değişmez). */
export interface Seo {
  baslik: string;
  aciklama: string;
  schemaTur: string;
  fiyatAraligi?: string;
  schemaEk?: Record<string, unknown>;
  /** Sitenin yayınlanacağı tam adres: "https://selinada.com" (link önizlemesi için) */
  siteAdresi?: string;
}

export interface RandevuAyar {
  /** Online randevu/rezervasyon açık mı */
  acik: boolean;
  /** Takvimde saatler kaç dakikada bir (15, 30, 60) */
  slotDk: number;
  /** Aynı anda kaç müşteri / masa / koltuk */
  kapasite: number;
  /** Hizmet süresi bilinmiyorsa kaç dakika yer ayrılır */
  varsayilanSureDk: number;
  /** Kaç gün sonrasına kadar randevu alınabilir */
  ileriGun: number;
  /** En az kaç dakika önceden alınabilir */
  minOncedenDk: number;
  /** Tatil / kapalı günler: "2026-12-31" */
  kapaliTarihler: string[];
  /** Formun üstünde görünen kısa not */
  not?: string;
  /**
   * Randevuda birden fazla hizmet seçilebilsin mi. Boşsa kategori varsayılanı
   * (kuaför, berber, diş, veteriner, fotoğrafçı, terzi: evet; kafe, restoran, emlak: hayır).
   * Sadece site.config.ts'den okunur (panelden değişmez).
   */
  cokluHizmet?: boolean;
}

export interface SiteConfig {
  /** Veritabanındaki sites.slug ile birebir aynı olmalı: "selin-kuafor" */
  slug: string;
  kategori: Kategori;
  icerik: Icerik;
  /** 7 satır, Pazartesi → Pazar. "09:00-20:00" veya "Kapalı". Gece yarısını geçerse "09:00-01:00" */
  saatler: string[];
  ogeler: Partial<Record<OgeTur, Oge[]>>;
  randevu: RandevuAyar;
  seo: Seo;
}

/* --------------------------- canlı veriler --------------------------- */

export type RandevuDurum = "bekliyor" | "onaylandi" | "iptal";
export type SiparisDurum = "yeni" | "hazirlaniyor" | "tamamlandi" | "iptal";

/** Randevuda seçilen hizmetin anlık görüntüsü (appointments.hizmetler) */
export interface SeciliHizmet {
  id: string | null;
  ad: string;
  sure_dk: number;
  fiyat?: string | null;
  fiyat_tipi?: FiyatTipi | null;
}

/** site: ziyaretçi talebi · elle: işletmenin girdiği telefon randevusu · blok: kapatılan saat */
export type RandevuKaynak = "site" | "elle" | "blok";

export interface Randevu {
  id: string;
  oge_id: string | null;
  /** Tek satır özet ("Muayene, Aşı"). Eski kayıtlarda tek hizmet adı. */
  hizmet_ad: string | null;
  /** Seçilen hizmetler (eski kayıtlarda boş) */
  hizmetler?: SeciliHizmet[] | null;
  kaynak?: RandevuKaynak;
  kaynak_no?: number;
  /** Müşterinin sorgulama / iptal kodu (site talepleri, şema sürüm 3+) */
  kod?: string | null;
  /** Müşteri kendi kodu ile iptal ettiyse zamanı */
  musteri_iptal_at?: string | null;
  tarih: string; // YYYY-MM-DD
  saat: string; // HH:MM
  sure_dk: number;
  kisi_sayisi: number | null;
  musteri_ad: string;
  telefon: string;
  musteri_notu: string | null;
  ek: Record<string, string> | null;
  durum: RandevuDurum;
  isletme_notu: string | null;
  goruldu: boolean;
  created_at: string;
}

export interface Siparis {
  id: string;
  tur: string;
  detay: Record<string, string>;
  musteri_ad: string;
  telefon: string;
  teslim_tarihi: string | null;
  durum: SiparisDurum;
  goruldu: boolean;
  isletme_notu: string | null;
  created_at: string;
}

/** Randevu takvimi için dolu aralıklar (kişisel veri içermez) */
export interface DoluAralik {
  tarih: string;
  baslangic: string; // HH:MM
  bitis: string; // HH:MM  (24:00'ü geçerse "24:00" sınırlanır)
  kaynak_no: number;
}

/** Veritabanından gelen, config'in üstüne yazılan veriler */
export interface CanliVeri {
  siteId: string;
  tohumlandi: boolean;
  icerik: Partial<Icerik>;
  ogeler: Partial<Record<OgeTur, Oge[]>> | null;
  saatler: string[] | null;
  randevu: RandevuAyar | null;
  /** İçeriğin veritabanında son güncellendiği an (ISO). Sağlık sitelerinde "Son güncelleme". */
  guncellendi?: string | null;
}

export interface RandevuGirdi {
  /** Seçilen hizmetler. id veritabanındaki items.id (tohumlanmamış sitede config id'si / null) */
  hizmetler: { id: string | null; ad: string }[];
  tarih: string;
  saat: string;
  /** Tarayıcının hesapladığı toplam süre (sadece gösterim; sunucu kendisi hesaplar) */
  sureDk: number;
  kisiSayisi: number | null;
  ad: string;
  telefon: string;
  not: string;
  ek: Record<string, string>;
  /** Personel bazlı randevu: seçilen kişinin no'su (null: fark etmez). Personel yoksa gönderilmez. */
  personelNo?: number | null;
}

/** Panel: saat kapatma / telefon randevusu */
export interface SaatKapatGirdi {
  tarih: string;
  bas: string; // HH:MM
  bit: string; // HH:MM ("24:00" gün sonu)
  /** null: bütün kaynaklar (koltuk / masa / hekim) */
  kaynakNo: number | null;
  not?: string;
  /** Doluysa "telefon randevusu" olarak kaydedilir (tek kaynak) */
  ad?: string;
  telefon?: string;
}

export interface SiparisGirdi {
  tur: string;
  detay: Record<string, string>;
  ad: string;
  telefon: string;
  teslimTarihi: string | null;
}
