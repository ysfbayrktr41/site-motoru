import type { Randevu } from "../tipler";
import { gunAraligi } from "./randevu";
import { dk } from "./saat";

/* =====================================================================
   Panel uyarıları: bir gün kapatılınca / çalışma saatleri değişince
   hangi müşteri randevuları "dışarıda kalır"? (Bloklar ve iptaller sayılmaz.)
   ===================================================================== */

/** Müşteri kaydı mı (site talebi ya da telefon randevusu), iptal değil */
export const aktifMusteriKaydi = (r: Randevu) => r.kaynak !== "blok" && r.durum !== "iptal";

/** Verilen günlerde, bugünden itibaren aktif müşteri randevuları */
export function gunlerdekiRandevular(liste: Randevu[], gunler: string[], bugun: string): Randevu[] {
  const k = new Set(gunler);
  return liste
    .filter((r) => aktifMusteriKaydi(r) && r.tarih >= bugun && k.has(r.tarih))
    .sort((a, b) => (a.tarih + a.saat).localeCompare(b.tarih + b.saat));
}

export type DisardaNeden = "gun_kapali" | "saat_disi" | "tatil";

/** Çalışma saatleri / tatil günlerine göre artık dışarıda kalan ileri tarihli randevular */
export function saatDisiRandevular(
  liste: Randevu[],
  saatler: string[],
  kapaliTarihler: string[],
  bugun: string,
): { r: Randevu; neden: DisardaNeden }[] {
  const out: { r: Randevu; neden: DisardaNeden }[] = [];
  for (const r of liste) {
    if (!aktifMusteriKaydi(r) || r.tarih < bugun) continue;
    if (kapaliTarihler.includes(r.tarih)) {
      out.push({ r, neden: "tatil" });
      continue;
    }
    const a = gunAraligi(saatler, r.tarih);
    if (!a) {
      out.push({ r, neden: "gun_kapali" });
      continue;
    }
    const bas = dk(r.saat);
    if (bas < a[0] || bas + r.sure_dk > a[1]) out.push({ r, neden: "saat_disi" });
  }
  return out.sort((x, y) => (x.r.tarih + x.r.saat).localeCompare(y.r.tarih + y.r.saat));
}
