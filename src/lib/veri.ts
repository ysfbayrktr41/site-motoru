import type {
  CanliVeri,
  DoluAralik,
  Icerik,
  Oge,
  OgeTur,
  Randevu,
  RandevuAyar,
  RandevuDurum,
  RandevuGirdi,
  SaatKapatGirdi,
  SeciliHizmet,
  SiparisDurum,
  Siparis,
  SiparisGirdi,
} from "../tipler";
import { DEMO } from "./ortam";

/* =====================================================================
   Veri katmanı. Supabase anahtarı varsa Supabase, yoksa demo (localStorage).
   Sayfalar sadece bu arayüzü kullanır.
   ===================================================================== */

export interface RandevuSonuc {
  id: string;
  hizmetAd: string | null;
  sureDk: number;
  hizmetler: SeciliHizmet[];
  /** Müşterinin sorgulama / iptal kodu (şema eskiyse null) */
  kod: string | null;
  /** Atanan kaynak (koltuk / personel no); şema eskiyse yok */
  kaynakNo?: number;
}

/** Müşterinin kendi randevusu (kod + telefonun son 4 hanesiyle). Kişisel veri içermez. */
export interface RandevuSorgu {
  tarih: string;
  saat: string;
  sureDk: number;
  hizmetAd: string | null;
  durum: RandevuDurum;
  musteriIptal: boolean;
  gecmis: boolean;
}

export interface PanelSite {
  id: string;
  kategori: string;
  ayarlar: Partial<Icerik> & { __tohum?: boolean };
}

export interface VeriKatmani {
  demo: boolean;

  /* ziyaretçi */
  siteYukle(): Promise<CanliVeri | null>;
  doluAraliklar(bas: string, bit: string): Promise<DoluAralik[]>;
  randevuOlustur(g: RandevuGirdi): Promise<RandevuSonuc>;
  siparisOlustur(g: SiparisGirdi): Promise<{ id: string }>;
  randevuSorgula(kod: string, tel4: string): Promise<RandevuSorgu>;
  randevuIptal(kod: string, tel4: string): Promise<{ tarih: string; saat: string }>;
  /** Pastane / fırın: günlük sipariş kapasitesi dolmuş teslim günleri (kişisel veri yok) */
  doluTeslimGunleri(bas: string, bit: string): Promise<string[]>;

  /* panel */
  oturum(): Promise<{ email: string } | null>;
  girisYap(email: string, sifre: string): Promise<void>;
  cikisYap(): Promise<void>;
  sahipSitesi(): Promise<PanelSite | null>;
  /** Veritabanındaki schema.sql sürümü (0: bilinmiyor / çok eski). Panel güncelleme uyarısı için. */
  semaSurumu(): Promise<number>;
  /** Panel: küçültülmüş fotoğrafı yükler, sitede kullanılacak adresi döndürür */
  gorselYukle(siteId: string, dosya: Blob, uzanti: string): Promise<string>;
  panelVerisi(siteId: string): Promise<{ ogeler: Partial<Record<OgeTur, Oge[]>>; saatler: string[] | null; randevu: RandevuAyar | null }>;
  icerikKaydet(siteId: string, ayarlar: PanelSite["ayarlar"]): Promise<void>;
  ogeleriKaydet(siteId: string, tur: OgeTur, ogeler: Oge[]): Promise<Oge[]>;
  saatleriKaydet(siteId: string, saatler: string[]): Promise<void>;
  randevuAyarKaydet(siteId: string, ayar: RandevuAyar): Promise<void>;
  randevular(siteId: string, basTarih: string): Promise<Randevu[]>;
  /** Saat kapat (blok) ya da ad verilmişse telefon randevusu ekle */
  saatKapat(siteId: string, g: SaatKapatGirdi): Promise<{ eklenen: number; atlanan: number }>;
  /** Kapalı saatleri aç (randevulara dokunmaz) */
  saatAc(siteId: string, g: Pick<SaatKapatGirdi, "tarih" | "bas" | "bit" | "kaynakNo">): Promise<{ acilan: number }>;
  randevuGuncelle(id: string, alanlar: Partial<{ durum: RandevuDurum; goruldu: boolean; isletme_notu: string | null }>): Promise<void>;
  siparisler(siteId: string): Promise<Siparis[]>;
  siparisGuncelle(id: string, alanlar: Partial<{ durum: SiparisDurum; goruldu: boolean; isletme_notu: string | null }>): Promise<void>;
  /** Görülmemiş kayıtları topluca "görüldü" yapar */
  gorulduYap(siteId: string, tablo: "appointments" | "orders", idler: string[]): Promise<void>;
}

/*
 * Uygulama tembel yüklenir: demo sitede Supabase istemcisi, gerçek sitede demo verisi
 * tarayıcıya hiç inmez (ikisi ayrı JavaScript parçası). Bütün metotlar zaten Promise döndürür.
 */
let yuklenen: Promise<VeriKatmani> | null = null;
const uygulama = () =>
  (yuklenen ??= DEMO
    ? import("./veri-demo").then((m) => m.demoVeri)
    : import("./veri-supabase").then((m) => m.supabaseVeri));

type Metot = Exclude<keyof VeriKatmani, "demo">;
const METOTLAR: Metot[] = [
  "siteYukle", "doluAraliklar", "randevuOlustur", "siparisOlustur", "randevuSorgula", "randevuIptal",
  "doluTeslimGunleri", "oturum", "girisYap", "cikisYap", "sahipSitesi", "semaSurumu", "gorselYukle",
  "panelVerisi", "icerikKaydet", "ogeleriKaydet", "saatleriKaydet", "randevuAyarKaydet", "randevular",
  "saatKapat", "saatAc", "randevuGuncelle", "siparisler", "siparisGuncelle", "gorulduYap",
];

export const veri = { demo: DEMO } as VeriKatmani;
for (const ad of METOTLAR) {
  (veri as unknown as Record<string, unknown>)[ad] = (...a: unknown[]) =>
    uygulama().then((v) => (v[ad] as (...x: unknown[]) => Promise<unknown>)(...a));
}
