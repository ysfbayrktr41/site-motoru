import type { Fiyat, Icerik } from "../tipler";
import { VITRIN } from "./ortam";

/* Biçimlendirme ve link yardımcıları (şablonlardaki "SİTE MOTORU"nun karşılığı) */

export const GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
export const SCHEMA_GUN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const rakam = (v: unknown) => String(v ?? "").replace(/\D/g, "");

// Vitrin demosundaki numaralar uydurmadır; gerçek birine ait olabilecekleri için arama / mesaj yerine açıklama sayfası açılır
const VITRIN_ILETISIM = VITRIN ? VITRIN + "/contact-disabled.html" : "";

export const telHref = (tel: string) => VITRIN_ILETISIM || "tel:" + String(tel || "").replace(/[^\d+]/g, "");

export function waHref(S: Pick<Icerik, "whatsapp" | "whatsappMesaj" | "ad">, mesaj?: string) {
  if (VITRIN_ILETISIM) return VITRIN_ILETISIM;
  return (
    "https://wa.me/" +
    rakam(S.whatsapp) +
    "?text=" +
    encodeURIComponent(mesaj || S.whatsappMesaj || `Merhaba, ${S.ad} web sitenizden yazıyorum.`)
  );
}

/** Müşterinin telefonuna WhatsApp linki (panelden onay mesajı için) */
export function waMusteri(telefon: string, mesaj: string) {
  if (VITRIN_ILETISIM) return VITRIN_ILETISIM;
  let r = telefonNormal(telefon);
  if (r.length === 10) r = "90" + r;
  return "https://wa.me/" + r + "?text=" + encodeURIComponent(mesaj);
}

export const yolHref = (S: Pick<Icerik, "haritaSorgu" | "adres">) =>
  "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(S.haritaSorgu || S.adres || "");

export const haritaSrc = (S: Pick<Icerik, "haritaSorgu" | "adres">) =>
  "https://www.google.com/maps?q=" + encodeURIComponent(S.haritaSorgu || S.adres || "") + "&output=embed";

export function fiyat(f: Fiyat | undefined | null): string {
  if (f === "" || f == null) return "";
  if (typeof f === "number") return f.toLocaleString("tr-TR") + " ₺";
  return String(f);
}

/** Panelden gelen fiyat yazısını sayıya çevirir ("450" → 450), değilse yazı kalır */
export function fiyatOku(v: unknown): Fiyat | undefined {
  if (v == null) return undefined;
  if (typeof v === "number") return v;
  const s = String(v).trim();
  if (!s) return undefined;
  if (/^\d{1,9}$/.test(s)) return Number(s);
  return s;
}

export function sureYazi(dk?: number): string {
  if (!dk) return "";
  if (dk < 60) return `${dk} dk`;
  const s = Math.floor(dk / 60);
  const d = dk % 60;
  return d ? `${s} sa ${d} dk` : `${s} sa`;
}

export function grupla<T>(liste: T[] | undefined, al: (x: T) => string | undefined): [string, T[]][] {
  const sira: string[] = [];
  const harita: Record<string, T[]> = {};
  (liste || []).forEach((x) => {
    const g = al(x) || "Diğer";
    if (!harita[g]) {
      harita[g] = [];
      sira.push(g);
    }
    harita[g].push(x);
  });
  return sira.map((g) => [g, harita[g]]);
}

export function slug(t: string): string {
  return String(t)
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Yerel tarih → "YYYY-MM-DD" */
export function isoTarih(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const g = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${g}`;
}

/** "YYYY-MM-DD" → yerel öğlen (gün kaymasını önler) */
export function tarihOku(iso: string): Date {
  return new Date(iso + "T12:00:00");
}

export function uzunTarih(iso: string): string {
  return tarihOku(iso).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
}

export function kisaTarih(iso: string): string {
  return tarihOku(iso).toLocaleDateString("tr-TR", { weekday: "short", day: "numeric", month: "short" });
}

/**
 * Türkiye numarasını 10 haneye indirger: "0532 111 22 33", "+90 (532) 111-22-33",
 * "0090 532...", "905321112233", "532 111 2233" → "5321112233". Tanınmazsa rakamlar.
 */
export function telefonNormal(t: string): string {
  let r = rakam(t);
  if (r.startsWith("00")) r = r.slice(2);
  if (r.length === 12 && r.startsWith("90")) r = r.slice(2);
  if (r.length === 11 && r.startsWith("0")) r = r.slice(1);
  return r;
}

/** Türkiye cep (5xx), sabit hat (2xx-4xx) ya da 850 numarası */
export function telefonGecerli(t: string): boolean {
  return /^(5\d{9}|[2-4]\d{9}|8[58]0\d{7})$/.test(telefonNormal(t));
}

/** "0532 111 22 33" biçimi (tanınmazsa yazıldığı gibi) */
export function telefonDuzenle(t: string): string {
  const r = telefonNormal(t);
  if (r.length !== 10) return t.trim();
  return `0${r.slice(0, 3)} ${r.slice(3, 6)} ${r.slice(6, 8)} ${r.slice(8)}`;
}

export const temizle = (s: unknown, max = 500) => String(s ?? "").trim().slice(0, max);
