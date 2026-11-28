import type { Oge, OgeTur, RandevuAyar } from "../tipler";
import { fiyatOku } from "./bicim";
import { saatOku } from "./saat";

/* Veritabanı satırı <-> uygulama nesnesi dönüşümleri */

export interface ItemSatir {
  id: string;
  site_id?: string;
  tur: OgeTur;
  sira?: number;
  grup: string | null;
  ad: string;
  fiyat: string | null;
  aciklama: string | null;
  sure_dk: number | null;
  aktif?: boolean;
  ek: Record<string, unknown> | null;
}

const TEMEL = new Set(["id", "grup", "ad", "fiyat", "aciklama", "sure"]);

export function ogeDbden(r: ItemSatir): Oge {
  const ek = (r.ek || {}) as Partial<Oge>;
  const o: Oge = { ...ek, id: r.id, ad: r.ad };
  if (r.grup) o.grup = r.grup;
  const f = fiyatOku(r.fiyat);
  if (f !== undefined) o.fiyat = f;
  if (r.aciklama) o.aciklama = r.aciklama;
  if (r.sure_dk) o.sure = r.sure_dk;
  return o;
}

export function ogeDbye(o: Oge, tur: OgeTur, sira: number, siteId: string): ItemSatir {
  const ek: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) {
    if (TEMEL.has(k) || v === undefined || v === "" || v === null) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    ek[k] = v;
  }
  return {
    id: o.id && uuidMi(o.id) ? o.id : yeniUuid(),
    site_id: siteId,
    tur,
    sira,
    grup: o.grup?.trim() || null,
    ad: o.ad.trim(),
    fiyat: o.fiyat === undefined || o.fiyat === "" ? null : String(o.fiyat),
    aciklama: o.aciklama?.trim() || null,
    sure_dk: o.sure && o.sure >= 5 ? Math.round(o.sure) : null,
    aktif: true,
    ek,
  };
}

export function ogeleriGrupla(satirlar: ItemSatir[]): Partial<Record<OgeTur, Oge[]>> {
  const out: Partial<Record<OgeTur, Oge[]>> = {};
  for (const r of satirlar) (out[r.tur] ||= []).push(ogeDbden(r));
  return out;
}

export interface SaatSatir {
  gun: number;
  acilis: string | null;
  kapanis: string | null;
  kapali: boolean;
}

export function saatlerDbden(rows: SaatSatir[]): string[] | null {
  if (!rows || rows.length === 0) return null;
  const out = Array.from({ length: 7 }, () => "Kapalı");
  for (const r of rows) {
    if (r.gun < 0 || r.gun > 6) continue;
    out[r.gun] = r.kapali || !r.acilis || !r.kapanis ? "Kapalı" : `${r.acilis.slice(0, 5)}-${r.kapanis.slice(0, 5)}`;
  }
  return out;
}

export function saatlerDbye(saatler: string[], siteId: string) {
  return Array.from({ length: 7 }, (_, gun) => {
    const s = saatOku(saatler[gun]);
    return s
      ? { site_id: siteId, gun, acilis: s.acilis, kapanis: s.kapanis, kapali: false }
      : { site_id: siteId, gun, acilis: null, kapanis: null, kapali: true };
  });
}

export interface AyarSatir {
  acik: boolean;
  slot_dk: number;
  kapasite: number;
  varsayilan_sure_dk: number;
  ileri_gun: number;
  min_onceden_dk: number;
  kapali_tarihler: string[] | null;
  form_notu: string | null;
}

export function ayarDbden(r: AyarSatir | null | undefined): RandevuAyar | null {
  if (!r) return null;
  return {
    acik: !!r.acik,
    slotDk: r.slot_dk,
    kapasite: r.kapasite,
    varsayilanSureDk: r.varsayilan_sure_dk,
    ileriGun: r.ileri_gun,
    minOncedenDk: r.min_onceden_dk,
    kapaliTarihler: r.kapali_tarihler || [],
    not: r.form_notu || undefined,
  };
}

export function ayarDbye(a: RandevuAyar): AyarSatir {
  return {
    acik: a.acik,
    slot_dk: a.slotDk,
    kapasite: a.kapasite,
    varsayilan_sure_dk: a.varsayilanSureDk,
    ileri_gun: a.ileriGun,
    min_onceden_dk: a.minOncedenDk,
    kapali_tarihler: a.kapaliTarihler,
    form_notu: a.not?.trim() || null,
  };
}

export const uuidMi = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

export function yeniUuid(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  const b = new Uint8Array(16);
  if (c && c.getRandomValues) c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const KODLAR: Record<string, string> = {
  site_yok: "Bu site şu an yayında değil.",
  randevu_kapali: "Online randevu şu an kapalı. Lütfen telefonla ya da WhatsApp'tan ulaşın.",
  siparis_kapali: "Online sipariş şu an kapalı. Lütfen telefonla ya da WhatsApp'tan ulaşın.",
  bilgi_eksik: "Adınızı ve geçerli bir telefon numarası yazın.",
  telefon_gecersiz: "Telefon numaranızı 05xx xxx xx xx biçiminde yazın.",
  tarih_gecersiz: "Bu tarih için talep alınamıyor. Başka bir gün seçin.",
  gun_kapali: "Seçtiğiniz gün kapalıyız. Başka bir gün seçin.",
  saat_gecersiz: "Bu saat çalışma saatlerimizin dışında. Listeden bir saat seçin.",
  cok_yakin: "Bu saat çok yakın. Daha ileri bir saat seçin ya da bizi arayın.",
  cok_fazla_talep: "Bu numarayla bugün çok sayıda talep gönderildi. Onay için bizi arayın ya da WhatsApp'tan yazın.",
  yogun: "Şu an çok sayıda talep geliyor. Birkaç dakika sonra tekrar deneyin ya da WhatsApp'tan yazın.",
  dolu: "Bu saat az önce doldu.",
  hizmet_cok: "En fazla 6 hizmet seçebilirsiniz.",
  sure_cok: "Seçtiğiniz hizmetler bir güne sığmıyor. Birkaç hizmeti çıkarın ya da bizi arayın.",
  hizmet_gecersiz: "Hizmet listesi az önce güncellendi. Sayfayı yenileyip tekrar seçin.",
  yetki_yok: "Bu işlem için yetkiniz yok. Tekrar giriş yapın.",
  kod_gecersiz: "Randevu kodu ya da telefonun son 4 hanesi eşleşmedi. Kodu WhatsApp mesajınızdan kontrol edin.",
  iptal_gecmis: "Bu randevunun saati geçmiş ya da zaten iptal edilmiş.",
  depo_yok: "Fotoğraf yükleme henüz kurulmadı (Supabase Storage). schema.sql'i çalıştırın ya da fotoğraf yolunu elle yazın.",
  depo_yetki: "Fotoğraf yüklenemedi: bu klasöre yazma izniniz yok. schema.sql'i yeniden çalıştırıp tekrar giriş yapın.",
  depo_buyuk: "Fotoğraf çok büyük. Daha küçük bir fotoğraf seçin.",
  gorsel_okunamadi: "Bu dosya fotoğraf olarak açılamadı. JPG, PNG ya da WebP seçin.",
  hazirlik_yetmez: "Bu ürün için daha ileri bir teslim günü seçin (hazırlık süresi yetmiyor).",
  teslim_dolu: "Bu teslim günü için sipariş kapasitemiz doldu. Başka bir gün seçin.",
  personel_uygun_degil: "Seçtiğiniz kişi bu saatte ya da bu hizmette uygun değil. Başka bir saat ya da \"Fark etmez\" seçin.",
  liste_degisti: "Bu liste başka bir cihazda değiştirilmiş. Kaybolmasın diye kaydetmedik: sayfayı yenileyip değişikliğinizi tekrar yapın.",
};

export type HataTuru = "kullanici" | "sema" | "baglanti" | "oturum" | "diger";

/** Hatanın türü: formlar sistem / bağlantı hatasında WhatsApp yedeğini öne çıkarır */
export function hataTuru(e: unknown): HataTuru {
  const m = e instanceof Error ? e.message : String(e);
  const v = (e || {}) as { kod?: string; durum?: number };
  if (v.kod === "oturum_yok" || v.durum === 401 || /JWT expired|invalid JWT/i.test(m)) return "oturum";
  for (const k of Object.keys(KODLAR)) if (new RegExp(`\\b${k}\\b`).test(m)) return "kullanici";
  // schema.sql güncellenmemiş: fonksiyon / sütun yok
  if (v.kod === "PGRST202" || v.kod === "PGRST204" || v.kod === "42703" || v.kod === "42883" ||
      /Could not find the function|column .* does not exist|function .* does not exist/i.test(m))
    return "sema";
  if (v.kod === "zaman_asimi" || (v.durum !== undefined && (v.durum >= 500 || v.durum === 0)) ||
      /Failed to fetch|NetworkError|Load failed|network error/i.test(m))
    return "baglanti";
  return "diger";
}

/**
 * Sunucudan gelen hata kodlarını kullanıcıya gösterilecek metne çevirir.
 * panel: true ise işletme sahibine teknik ama anlaşılır yol gösterir.
 */
export function hataMesaji(e: unknown, secenek: { panel?: boolean } = {}): string {
  const m = e instanceof Error ? e.message : String(e);
  const tur = hataTuru(e);
  if (tur === "kullanici") {
    for (const k of Object.keys(KODLAR)) if (new RegExp(`\\b${k}\\b`).test(m)) return KODLAR[k];
  }
  if (tur === "oturum") return "Oturum süresi doldu. Tekrar giriş yapın.";
  if (tur === "sema") {
    console.warn("Veritabanı şeması eski görünüyor: supabase/schema.sql'i SQL Editor'da çalıştırın.", m);
    return secenek.panel
      ? "Veritabanı güncel değil: supabase/schema.sql dosyasının tamamını Supabase > SQL Editor'da bir kez çalıştırın."
      : "Online talep şu an alınamıyor. Size uygun saati WhatsApp'tan ya da telefonla iletin, hemen ayarlayalım.";
  }
  if (tur === "baglanti") {
    if ((e as { kod?: string })?.kod === "zaman_asimi")
      return secenek.panel
        ? "Sunucu geç yanıt verdi. İşlem tamamlanmış olabilir; listeyi yenileyip kontrol edin."
        : "Yanıt gecikti. Talebiniz ulaşmış olabilir; tekrar göndermeden önce WhatsApp'tan ya da telefonla teyit edin.";
    const sunucu = (e as { durum?: number })?.durum !== undefined && ((e as { durum: number }).durum >= 500);
    if (secenek.panel)
      return sunucu
        ? "Sunucu şu an yanıt vermiyor. Supabase projesi uyku moduna geçmiş olabilir (README: \"Supabase uyku\"); birkaç dakika sonra tekrar deneyin."
        : "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin. Sorun sürerse Supabase projesi uyku moduna geçmiş olabilir (README: \"Supabase uyku\").";
    return sunucu
      ? "Online talep şu an alınamıyor. Talebinizi WhatsApp'tan iletin, hemen ayarlayalım."
      : "Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin ya da WhatsApp'tan yazın.";
  }
  return m || "Bir şeyler ters gitti. Tekrar deneyin.";
}
