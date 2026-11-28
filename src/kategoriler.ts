import type { Kategori, Oge, OgeTur } from "./tipler";

/* =====================================================================
   Kategori tanımları: tema, yazı tipi, randevu/sipariş davranışı ve
   panelde hangi listelerin hangi alanlarla düzenleneceği.
   ===================================================================== */

export type AlanTip = "metin" | "uzun" | "sayi" | "fiyat" | "bool" | "renk" | "renkler" | "liste" | "secim" | "gorsel" | "coklu";

export interface OgeAlan {
  k: keyof Oge;
  etiket: string;
  tip: AlanTip;
  secenekler?: string[];
  /** secim: seçeneklerin ekranda görünen adları (secenekler ile aynı sırada) */
  etiketler?: string[];
  ipucu?: string;
  zorunlu?: boolean;
}

export interface ListeTanim {
  tur: OgeTur;
  /** Panel sekme adı */
  baslik: string;
  /** Tekil ad: "hizmet", "ürün" */
  tekil: string;
  alanlar: OgeAlan[];
}

export interface EkAlan {
  ad: string;
  etiket: string;
  secenekler?: string[];
  placeholder?: string;
  zorunlu?: boolean;
}

export interface RandevuTanim {
  /** Bölüm başlığı: "Randevu al", "Masa ayırtın" */
  baslik: string;
  /** Açıklama metni */
  aciklama: string;
  /** Gönder butonu */
  buton: string;
  /** Hizmet seçtirilsin mi, hangi listeden */
  hizmetListesi: OgeTur | null;
  hizmetEtiket: string;
  /** Hizmet seçimi zorunlu mu (değilse "Fark etmez / danışmak istiyorum" seçeneği çıkar) */
  hizmetZorunlu: boolean;
  /** Birden fazla hizmet seçilebilsin mi (config'te randevu.cokluHizmet ile değişir) */
  cokluHizmet: boolean;
  /** Kapasitedeki tek birimin adı: "koltuk", "masa", "hekim" (panel takviminde) */
  kaynakAdi: string;
  /** Kişi sayısı sorulsun mu (restoran, kafe) */
  kisiSor: boolean;
  ekAlanlar: EkAlan[];
  /** Panelde "kapasite" alanının etiketi */
  kapasiteEtiket: string;
  /** Kayıt adı: "randevu", "rezervasyon" */
  kayitAdi: string;
  /** "randevunuz", "rezervasyonunuz" (onay mesajı için) */
  kayitIyelik: string;
}

export interface KategoriTanim {
  ad: string;
  /**
   * Önceden yüklenecek yazı tipi dosyaları (public/fonts/<ad>.woff2; ilki gövde, ikincisi başlık).
   * @font-face tanımları public/fonts/<kategori>.css içinde; yazı tipleri yerelde barındırılır.
   */
  fontlar: string[];
  /** Tarayıcı çubuğu rengi + panel vurgu rengi */
  renk: string;
  /** Online randevu desteği (null: yok) */
  randevu: RandevuTanim | null;
  /** Sipariş formu (pastane, fırın, çiçekçi) */
  siparis: boolean;
  listeler: ListeTanim[];
  /** Panelde "Bilgiler" sekmesinde ek olarak düzenlenen alanlar */
  ekIcerikAlanlari: { k: string; etiket: string; tip: "metin" | "uzun" | "liste" | "sayi"; ipucu?: string }[];
  /**
   * Sağlık tanıtım kuralları (Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Faaliyetleri
   * Hakkında Yönetmelik, RG 12.11.2025):
   *  - "kilitli": fiyat / kampanya / indirim / hasta yorumu sitede gösterilmez ve panelden açılamaz
   *  - "temkinli": aynı modüller varsayılan kapalı, işletme uyarıyı görerek açabilir
   * Sitede "Son güncelleme" ve "İçerikten sorumlu" satırı her iki durumda da görünür.
   * (Kampanya / yorum modülleri eklendiğinde bu alana bakmalı.)
   */
  saglik?: "kilitli" | "temkinli";
}

/**
 * Menüde gösterilen 14 alerjen (Türk Gıda Kodeksi Gıda Etiketleme ve Tüketicileri Bilgilendirme
 * Yönetmeliği, Ek-1'deki liste; kısa adlarıyla).
 */
export const ALERJENLER = [
  "Gluten",
  "Kabuklu deniz ürünleri",
  "Yumurta",
  "Balık",
  "Yer fıstığı",
  "Soya",
  "Süt",
  "Sert kabuklu yemişler",
  "Kereviz",
  "Hardal",
  "Susam",
  "Sülfit",
  "Acı bakla (lupin)",
  "Yumuşakçalar",
];

/** QR menü sayfası (/menu/) olan kategoriler */
export const QR_MENU: Kategori[] = ["kafe", "restoran", "pastane", "firin"];

/** Personel bazlı randevu desteklenen kategoriler (kuaför = güzellik salonu da) */
export const PERSONEL_KATEGORI: Kategori[] = ["kuafor", "berber", "dis", "veteriner", "fotografci", "terzi"];

/** Kategori için tanıtım modülü (fiyat, kampanya, yorum) açılabilir mi */
export function tanitimSerbest(k: Kategori): boolean {
  return KATEGORILER[k].saglik !== "kilitli";
}

const A = {
  grup: (etiket = "Grup"): OgeAlan => ({ k: "grup", etiket, tip: "metin" }),
  ad: (etiket = "Ad"): OgeAlan => ({ k: "ad", etiket, tip: "metin", zorunlu: true }),
  fiyat: (): OgeAlan => ({ k: "fiyat", etiket: "Fiyat", tip: "fiyat", ipucu: "450 ya da \"2.500 ₺'den\"" }),
  fiyatTipi: (): OgeAlan => ({
    k: "fiyatTipi",
    etiket: "Fiyat gösterimi",
    tip: "secim",
    secenekler: ["", "sabit", "baslayan", "gizli"],
    etiketler: ["Site ayarı (Bilgiler sekmesi)", "Fiyatı göster", "\"…'den başlayan\" yaz", "Gizle (fiyat için yazın)"],
  }),
  sure: (): OgeAlan => ({ k: "sure", etiket: "Süre (dk)", tip: "sayi", ipucu: "Takvimde bu kadar yer ayrılır" }),
  aciklama: (): OgeAlan => ({ k: "aciklama", etiket: "Açıklama", tip: "uzun" }),
  gorsel: (): OgeAlan => ({ k: "gorsel", etiket: "Fotoğraf", tip: "gorsel", ipucu: "Yükleyin ya da /img/ornek.jpg yazın (boşsa çizim)" }),
  alerjen: (): OgeAlan => ({ k: "alerjenler", etiket: "Alerjenler", tip: "coklu", secenekler: ALERJENLER }),
  kalori: (): OgeAlan => ({ k: "kalori", etiket: "Kalori (kcal)", tip: "sayi", ipucu: "İsteğe bağlı" }),
  hazirlik: (): OgeAlan => ({ k: "hazirlik", etiket: "Hazırlık süresi (gün)", tip: "sayi", ipucu: "Sipariş en az kaç gün önceden verilsin (boş: aynı gün)" }),
};

/** İsteğe bağlı galeri (sitede "Galeri" bölümü + büyütme penceresi) */
const galeriListesi = (ipucu = "Yükleyin ya da /img/ornek.jpg yazın"): ListeTanim => ({
  tur: "galeri",
  baslik: "Galeri",
  tekil: "fotoğraf",
  alanlar: [
    { k: "ad", etiket: "Başlık", tip: "metin", zorunlu: true, ipucu: "Fotoğrafın kısa açıklaması (ekran okuyucular için de)" },
    { k: "gorsel", etiket: "Fotoğraf", tip: "gorsel", ipucu },
    { k: "aciklama", etiket: "Alt yazı", tip: "uzun" },
  ],
});

const hizmetListesi = (baslik = "Hizmetler", tekil = "hizmet", ek: OgeAlan[] = []): ListeTanim => ({
  tur: "hizmet",
  baslik,
  tekil,
  alanlar: [A.grup(), A.ad(), A.fiyat(), A.fiyatTipi(), A.sure(), A.aciklama(), ...ek],
});

const KAPASITE: KategoriTanim["ekIcerikAlanlari"][number] = {
  k: "siparisKapasite",
  etiket: "Günlük sipariş kapasitesi",
  tip: "sayi",
  ipucu: "Bir teslim gününe en fazla kaç sipariş alınsın; dolan gün formda seçilemez (boş / 0: sınırsız)",
};

export const KATEGORILER: Record<Kategori, KategoriTanim> = {
  kuafor: {
    ad: "Kuaför & güzellik",
    fontlar: ["Poppins-Regular", "Gloock-Regular"],
    renk: "#3B1D3E",
    randevu: {
      baslik: "Randevu al",
      aciklama: "Hizmeti, günü ve boş saati seçin. Talebiniz salona düşer; onaylayınca size haber veririz.",
      buton: "Randevu talebini gönder",
      hizmetListesi: "hizmet",
      hizmetEtiket: "Hizmet",
      hizmetZorunlu: false,
      cokluHizmet: true,
      kaynakAdi: "koltuk",
      kisiSor: false,
      ekAlanlar: [],
      kapasiteEtiket: "Aynı anda kaç müşteriye bakılabilir (koltuk / çalışan)",
      kayitAdi: "randevu",
      kayitIyelik: "randevunuz",
    },
    siparis: false,
    listeler: [hizmetListesi()],
    ekIcerikAlanlari: [],
  },
  berber: {
    ad: "Berber",
    fontlar: ["FiraSans-Regular", "Anton-Regular"],
    renk: "#14213D",
    randevu: {
      baslik: "Sıranı şimdiden al",
      aciklama: "Hizmeti, günü ve boş saati seç. Usta onaylayınca saatin ayrılır.",
      buton: "Sıra talebini gönder",
      hizmetListesi: "hizmet",
      hizmetEtiket: "Hizmet",
      hizmetZorunlu: true,
      cokluHizmet: true,
      kaynakAdi: "koltuk",
      kisiSor: false,
      ekAlanlar: [],
      kapasiteEtiket: "Aynı anda kaç koltuk çalışıyor",
      kayitAdi: "sıra",
      kayitIyelik: "sıranız",
    },
    siparis: false,
    listeler: [hizmetListesi("Hizmetler", "hizmet", [{ k: "one", etiket: "Tabelada büyük göster", tip: "bool" }])],
    ekIcerikAlanlari: [],
  },
  kafe: {
    ad: "Kafe & kahvaltı",
    fontlar: ["BricolageGrotesque-Regular", "BricolageGrotesque-Bold"],
    renk: "#1E4E8C",
    randevu: {
      baslik: "Kahvaltıya yer ayırtın",
      aciklama: "Hafta sonu bahçe masaları erken doluyor. Kişi sayısını, günü ve saati seçin; masanızı ayıralım.",
      buton: "Rezervasyon talebini gönder",
      hizmetListesi: null,
      hizmetEtiket: "",
      hizmetZorunlu: false,
      cokluHizmet: false,
      kaynakAdi: "masa",
      kisiSor: true,
      ekAlanlar: [{ ad: "masa", etiket: "Masa tercihi", secenekler: ["Fark etmez", "Bahçe", "Salon (kapalı)"] }],
      kapasiteEtiket: "Rezervasyona ayrılan masa sayısı",
      kayitAdi: "rezervasyon",
      kayitIyelik: "rezervasyonunuz",
    },
    siparis: false,
    listeler: [
      {
        tur: "menu",
        baslik: "Menü",
        tekil: "ürün",
        alanlar: [
          { k: "grup", etiket: "Menü kategorisi", tip: "metin", zorunlu: true },
          A.ad(),
          A.fiyat(),
          A.fiyatTipi(),
          A.aciklama(),
          { k: "etiket", etiket: "Etiket", tip: "metin", ipucu: "Ör. En çok tercih edilen" },
          A.alerjen(),
          A.kalori(),
        ],
      },
    ],
    ekIcerikAlanlari: [],
  },
  restoran: {
    ad: "Restoran",
    fontlar: ["WorkSans-Regular", "Bitter-VF"],
    renk: "#231B17",
    randevu: {
      baslik: "Masa ayırtın",
      aciklama: "Kalabalık gruplar ve özel günler için önceden haber verin, ocağa yakın masayı ayıralım.",
      buton: "Rezervasyon talebini gönder",
      hizmetListesi: null,
      hizmetEtiket: "",
      hizmetZorunlu: false,
      cokluHizmet: false,
      kaynakAdi: "masa",
      kisiSor: true,
      ekAlanlar: [],
      kapasiteEtiket: "Rezervasyona ayrılan masa sayısı",
      kayitAdi: "rezervasyon",
      kayitIyelik: "rezervasyonunuz",
    },
    siparis: false,
    listeler: [
      {
        tur: "menu",
        baslik: "Menü",
        tekil: "ürün",
        alanlar: [
          { k: "grup", etiket: "Menü kategorisi", tip: "metin", zorunlu: true },
          A.ad(),
          A.fiyat(),
          A.fiyatTipi(),
          A.aciklama(),
          { k: "aci", etiket: "Acılı", tip: "bool" },
          A.alerjen(),
          A.kalori(),
        ],
      },
    ],
    ekIcerikAlanlari: [{ k: "paketServis", etiket: "Paket servis metni", tip: "uzun" }],
  },
  pastane: {
    ad: "Pastane",
    fontlar: ["DMSans-VF", "Lora-VF"],
    renk: "#C2304F",
    randevu: null,
    siparis: true,
    listeler: [
      {
        tur: "urun",
        baslik: "Vitrin",
        tekil: "ürün",
        alanlar: [A.ad(), A.fiyat(), A.fiyatTipi(), A.aciklama(), A.hazirlik(), { k: "renk", etiket: "Çizim rengi", tip: "renk" }, A.gorsel(), A.alerjen(), A.kalori()],
      },
    ],
    ekIcerikAlanlari: [{ k: "ozelSiparisNotu", etiket: "Özel sipariş notu", tip: "uzun" }, KAPASITE],
  },
  firin: {
    ad: "Fırın",
    fontlar: ["DMSans-VF", "Lora-VF"],
    renk: "#8A3B12",
    randevu: null,
    siparis: true,
    listeler: [
      {
        tur: "urun",
        baslik: "Tezgâh",
        tekil: "ürün",
        alanlar: [A.ad(), A.fiyat(), A.fiyatTipi(), A.aciklama(), A.hazirlik(), { k: "renk", etiket: "Çizim rengi", tip: "renk" }, A.gorsel(), A.alerjen(), A.kalori()],
      },
    ],
    ekIcerikAlanlari: [{ k: "ozelSiparisNotu", etiket: "Toplu sipariş notu", tip: "uzun" }, KAPASITE],
  },
  emlak: {
    ad: "Emlak ofisi",
    fontlar: ["Roboto-VF"],
    renk: "#0F3D47",
    randevu: {
      baslik: "Yerinde görmek için randevu alın",
      aciklama: "İlanı ve size uygun saati seçin. Danışmanımız onaylayınca mülkte buluşalım.",
      buton: "Gösterim talebini gönder",
      hizmetListesi: "ilan",
      hizmetEtiket: "Görmek istediğiniz ilan",
      hizmetZorunlu: false,
      cokluHizmet: false,
      kaynakAdi: "danışman",
      kisiSor: false,
      ekAlanlar: [],
      kapasiteEtiket: "Aynı saatte kaç gösterim yapılabilir (danışman sayısı)",
      kayitAdi: "gösterim",
      kayitIyelik: "gösteriminiz",
    },
    siparis: false,
    listeler: [
      {
        tur: "ilan",
        baslik: "İlanlar",
        tekil: "ilan",
        alanlar: [
          { k: "no", etiket: "İlan no", tip: "metin" },
          { k: "tip", etiket: "Satılık / kiralık", tip: "secim", secenekler: ["Satılık", "Kiralık"] },
          { k: "emlakTur", etiket: "Tür", tip: "metin", ipucu: "Daire, Villa, Arsa, Dükkan" },
          { k: "ad", etiket: "Başlık", tip: "metin", zorunlu: true },
          { k: "mahalle", etiket: "Mahalle", tip: "metin" },
          A.fiyat(),
          A.fiyatTipi(),
          { k: "oda", etiket: "Oda", tip: "metin", ipucu: "3+1" },
          { k: "m2", etiket: "m²", tip: "sayi" },
          { k: "kat", etiket: "Kat", tip: "metin" },
          { k: "ozellik", etiket: "Özellikler", tip: "liste", ipucu: "Virgülle ayırın: Havuz, Otopark" },
          A.gorsel(),
          { k: "link", etiket: "İlan linki", tip: "metin", ipucu: "sahibinden vb. (opsiyonel)" },
        ],
      },
    ],
    ekIcerikAlanlari: [{ k: "yetkiBelgeNo", etiket: "Yetki belgesi no", tip: "metin" }],
  },
  terzi: {
    ad: "Terzi",
    fontlar: ["Outfit-Regular", "IBMPlexSerif-Bold"],
    renk: "#22305A",
    randevu: {
      baslik: "Prova randevusu",
      aciklama: "Gelinlik, abiye ya da takım provası için gün ve saat seçin; atölyede sizi bekleyelim.",
      buton: "Prova talebini gönder",
      hizmetListesi: "hizmet",
      hizmetEtiket: "Ne için?",
      hizmetZorunlu: false,
      cokluHizmet: true,
      kaynakAdi: "prova alanı",
      kisiSor: false,
      ekAlanlar: [],
      kapasiteEtiket: "Aynı anda kaç prova yapılabilir",
      kayitAdi: "prova",
      kayitIyelik: "provanız",
    },
    siparis: false,
    listeler: [{ tur: "hizmet", baslik: "Fiyatlar", tekil: "işlem", alanlar: [A.grup(), A.ad(), A.fiyat(), A.fiyatTipi(), A.sure(), A.aciklama()] }],
    ekIcerikAlanlari: [],
  },
  cicekci: {
    ad: "Çiçekçi",
    fontlar: ["SourceSans3-VF", "Gelasio-VF"],
    renk: "#1F4D33",
    randevu: null,
    siparis: true,
    listeler: [
      {
        tur: "buket",
        baslik: "Buketler",
        tekil: "buket",
        alanlar: [
          A.ad(),
          A.fiyat(),
          A.fiyatTipi(),
          A.aciklama(),
          { k: "renkler", etiket: "Çiçek renkleri", tip: "renkler", ipucu: "Fotoğraf yoksa çizimde kullanılır" },
          A.gorsel(),
        ],
      },
    ],
    ekIcerikAlanlari: [
      { k: "ayniGunSonSaat", etiket: "Aynı gün teslimat son saati (17:00)", tip: "metin" },
      { k: "teslimatBolgesi", etiket: "Teslimat bölgesi", tip: "metin" },
      { k: "teslimatUcreti", etiket: "Teslimat ücreti", tip: "metin" },
    ],
  },
  fotografci: {
    ad: "Fotoğrafçı",
    fontlar: ["InstrumentSans-Regular", "InstrumentSerif-Regular"],
    renk: "#0E3B43",
    randevu: {
      baslik: "Çekim randevusu",
      aciklama: "Paketi ve günü seçin. Çekim yerini ve ayrıntıları onaylarken birlikte netleştiririz.",
      buton: "Çekim talebini gönder",
      hizmetListesi: "hizmet",
      hizmetEtiket: "Paket",
      hizmetZorunlu: false,
      cokluHizmet: true,
      kaynakAdi: "fotoğrafçı",
      kisiSor: false,
      ekAlanlar: [{ ad: "yer", etiket: "Çekim yeri", secenekler: ["Stüdyo", "Dış çekim", "Henüz bilmiyorum"] }],
      kapasiteEtiket: "Aynı anda kaç çekim yapılabilir (fotoğrafçı sayısı)",
      kayitAdi: "çekim",
      kayitIyelik: "çekiminiz",
    },
    siparis: false,
    listeler: [
      hizmetListesi("Paketler", "paket"),
      {
        tur: "galeri",
        baslik: "Portfolyo",
        tekil: "kare",
        alanlar: [
          { k: "ad", etiket: "Başlık", tip: "metin", zorunlu: true },
          { k: "grup", etiket: "Kategori", tip: "metin", ipucu: "Düğün, Bebek, Ürün" },
          A.gorsel(),
          { k: "renk", etiket: "Yer tutucu rengi", tip: "renk" },
        ],
      },
    ],
    ekIcerikAlanlari: [],
  },
  dis: {
    ad: "Diş kliniği",
    fontlar: ["Inter-Regular", "YoungSerif-Regular"],
    renk: "#134E4A",
    randevu: {
      baslik: "Muayene randevusu",
      aciklama: "Tedaviyi bilmiyorsanız \"Muayene\" seçin; hekimimiz sizi gördükten sonra plan çıkarır.",
      buton: "Randevu talebini gönder",
      hizmetListesi: "hizmet",
      hizmetEtiket: "Tedavi",
      hizmetZorunlu: false,
      cokluHizmet: true,
      kaynakAdi: "ünite",
      kisiSor: false,
      ekAlanlar: [],
      kapasiteEtiket: "Aynı anda kaç hasta bakılabilir (koltuk / hekim)",
      kayitAdi: "randevu",
      kayitIyelik: "randevunuz",
    },
    siparis: false,
    listeler: [hizmetListesi("Tedaviler", "tedavi")],
    ekIcerikAlanlari: [],
    saglik: "kilitli",
  },
  veteriner: {
    ad: "Veteriner",
    fontlar: ["FiraSans-Regular", "Outfit-Bold"],
    renk: "#1F3B2D",
    randevu: {
      baslik: "Muayene randevusu",
      aciklama: "Dostunuzun adını ve türünü yazın; aşı karnesini yanınızda getirmeyi unutmayın.",
      buton: "Randevu talebini gönder",
      hizmetListesi: "hizmet",
      hizmetEtiket: "Hizmet",
      hizmetZorunlu: false,
      cokluHizmet: true,
      kaynakAdi: "hekim",
      kisiSor: false,
      ekAlanlar: [{ ad: "hayvan", etiket: "Hayvanın türü ve adı", placeholder: "Ör. Kedi, Pamuk", zorunlu: true }],
      kapasiteEtiket: "Aynı anda kaç hasta bakılabilir (hekim sayısı)",
      kayitAdi: "randevu",
      kayitIyelik: "randevunuz",
    },
    siparis: false,
    listeler: [hizmetListesi()],
    ekIcerikAlanlari: [{ k: "acilTelefon", etiket: "Acil durum telefonu (7/24)", tip: "metin" }],
    saglik: "temkinli",
  },
};

// Her kategoride isteğe bağlı galeri (fotoğrafçının kendi portfolyosu var)
for (const k of Object.keys(KATEGORILER) as Kategori[]) {
  if (k === "fotografci") continue;
  KATEGORILER[k].listeler.push(
    galeriListesi(
      KATEGORILER[k].saglik
        ? "Klinik / muayenehane fotoğrafı. Tedavi öncesi-sonrası fotoğrafı koymayın (sağlık tanıtım yönetmeliği)."
        : undefined,
    ),
  );
}

export function kategori(k: Kategori): KategoriTanim {
  return KATEGORILER[k];
}

/** Randevu bu kategoride var mı ve panelden açık mı */
export function randevuVar(k: Kategori): boolean {
  return KATEGORILER[k].randevu !== null;
}
