import type { Fiyat, FiyatGosterimi, FiyatTipi } from "../tipler";
import { fiyat as fiyatHam } from "./bicim";

/* =====================================================================
   Fiyat gösterimi: site ayarı (icerik.fiyatGosterimi) + öğe düzeyinde
   geçersiz kılma (oge.fiyatTipi). Temalar, randevu formu ve panel bunu kullanır.
   ===================================================================== */

export const FIYAT_GOSTERIMLERI: { deger: FiyatGosterimi; ad: string; ornek: string }[] = [
  { deger: "goster", ad: "Fiyatları göster", ornek: "1.500 ₺" },
  { deger: "baslayan", ad: "\"…'den başlayan\" olarak göster", ornek: "1.500 ₺'den başlayan" },
  { deger: "gizle", ad: "Fiyatları gizle", ornek: "Fiyat için yazın" },
];

const SITE_TIP: Record<FiyatGosterimi, FiyatTipi> = { goster: "sabit", baslayan: "baslayan", gizle: "gizli" };

export function fiyatGosterimiOku(v: unknown): FiyatGosterimi {
  return v === "baslayan" || v === "gizle" ? v : "goster";
}

const tipMi = (v: unknown): v is FiyatTipi => v === "sabit" || v === "baslayan" || v === "gizli";

interface FiyatliOge {
  fiyat?: Fiyat | null;
  fiyatTipi?: FiyatTipi | null;
}

/** Öğenin geçerli fiyat tipi: öğede seçilmişse o, değilse site ayarı */
export function etkinFiyatTipi(o: FiyatliOge, mod: FiyatGosterimi): FiyatTipi {
  return tipMi(o.fiyatTipi) ? o.fiyatTipi : SITE_TIP[mod];
}

/** "1.250" → 1250, "2.500 ₺'den" → 2500, 450 → 450, "Sorunuz" → null */
export function fiyatSayi(f: Fiyat | null | undefined): number | null {
  if (f == null || f === "") return null;
  if (typeof f === "number") return Number.isFinite(f) ? f : null;
  const m = String(f).match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/);
  if (!m) return null;
  const n = Number(m[0].replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Yazı olarak girilmiş fiyat zaten "…'den / başlayan / itibaren" diyor mu */
export function baslayanYazisiMi(f: Fiyat | null | undefined): boolean {
  return typeof f === "string" && /['’]?\s*(den|dan|ten|tan)\b|başlayan|itibaren|\+\s*$/i.test(f);
}

export const tl = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " ₺";

/** Ekranda görünecek fiyat yazısı; gizliyse ya da fiyat yoksa "" */
export function fiyatYazi(o: FiyatliOge, mod: FiyatGosterimi): string {
  if (o.fiyat == null || o.fiyat === "") return "";
  const tip = etkinFiyatTipi(o, mod);
  if (tip === "gizli") return "";
  if (tip === "baslayan") {
    const n = fiyatSayi(o.fiyat);
    return n === null ? fiyatHam(o.fiyat) : `${tl(n)}'den başlayan`;
  }
  return fiyatHam(o.fiyat);
}

export interface Toplam {
  tutar: number;
  /** En az bir kalem "başlayan", gizli ya da fiyatsız: toplam alt sınırdır */
  baslayan: boolean;
}

/**
 * Seçilen kalemlerin toplamı. hepsiniGoster: panelde sahibine gizli fiyatlar da sayılır.
 * Hiçbir kalemin fiyatı okunamıyorsa null.
 */
export function toplamFiyat(liste: FiyatliOge[], mod: FiyatGosterimi, hepsiniGoster = false): Toplam | null {
  let tutar = 0;
  let bilinen = 0;
  let baslayan = false;
  for (const o of liste) {
    const tip = etkinFiyatTipi(o, mod);
    if (tip === "gizli" && !hepsiniGoster) {
      baslayan = true;
      continue;
    }
    const n = fiyatSayi(o.fiyat);
    if (n === null) {
      baslayan = true;
      continue;
    }
    tutar += n;
    bilinen++;
    if (tip === "baslayan" || baslayanYazisiMi(o.fiyat)) baslayan = true;
  }
  return bilinen ? { tutar, baslayan } : null;
}

export const toplamYazi = (t: Toplam) => tl(t.tutar) + (t.baslayan ? "'den başlayan" : "");

/** "Saç kesimi, Fön ve Boya" */
export function listeYazi(adlar: string[]): string {
  const l = adlar.filter(Boolean);
  if (l.length <= 1) return l[0] || "";
  return l.slice(0, -1).join(", ") + " ve " + l[l.length - 1];
}
