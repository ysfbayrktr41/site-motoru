import type { DoluAralik, RandevuAyar } from "../tipler";
import { isoTarih, tarihOku } from "./bicim";
import { dk, gunIndex, saatOku, saatYaz } from "./saat";

/* =====================================================================
   Boş saat hesabı. Aynı kural veritabanındaki randevu_olustur()
   fonksiyonunda da uygulanır; tarayıcıdaki hesap sadece gösterim içindir.

   Model: "kapasite" kadar kaynak (koltuk / masa / hekim) vardır. Bir randevu
   [saat, saat + süre) aralığında bir kaynağı kaplar. Bir saat, en az bir
   kaynak o aralık boyunca boşsa seçilebilir.
   ===================================================================== */

export interface Slot {
  saat: string;
  bos: boolean;
}

export interface Gun {
  iso: string;
  acik: boolean;
}

/** Bir günün çalışma aralığı (dakika). Gece yarısını geçen kapanışlar 24:00'te kesilir. */
export function gunAraligi(saatler: string[], iso: string): [number, number] | null {
  const d = new Date(iso + "T12:00:00");
  const s = saatOku(saatler[gunIndex(d)]);
  if (!s) return null;
  const bas = dk(s.acilis);
  const bit = s.gece ? 24 * 60 : dk(s.kapanis);
  return bit > bas ? [bas, bit] : null;
}

export function randevuGunleri(saatler: string[], ayar: RandevuAyar, bugun: Date): Gun[] {
  const out: Gun[] = [];
  for (let i = 0; i <= Math.max(0, ayar.ileriGun); i++) {
    const g = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate() + i, 12);
    const iso = isoTarih(g);
    const acik = !!gunAraligi(saatler, iso) && !ayar.kapaliTarihler.includes(iso);
    out.push({ iso, acik });
  }
  return out;
}

const cakisir = (a1: number, a2: number, b1: number, b2: number) => a1 < b2 && b1 < a2;

/**
 * Personel bazlı randevuda kaynaklar personeldir: no = randevudaki kaynak_no, saatler (varsa)
 * kişinin kendi çalışma saatleri. Boşsa 1..kapasite kaynak vardır, saatleri işletmeninkidir.
 */
export interface KaynakTanim {
  no: number;
  saatler?: string[];
}

export function bosKaynak(
  dolu: DoluAralik[],
  iso: string,
  bas: number,
  bit: number,
  kapasite: number,
  kaynaklar?: KaynakTanim[],
): number | null {
  const gun = dolu.filter((d) => d.tarih === iso);
  const adaylar = kaynaklar ?? Array.from({ length: Math.max(1, kapasite) }, (_, i) => ({ no: i + 1 }) as KaynakTanim);
  for (const k of adaylar) {
    if (k.saatler?.length) {
      const a = gunAraligi(k.saatler, iso);
      if (!a || bas < a[0] || bit > a[1]) continue;
    }
    const mesgul = gun.some((d) => d.kaynak_no === k.no && cakisir(bas, bit, dk(d.baslangic), dk(d.bitis)));
    if (!mesgul) return k.no;
  }
  return null;
}

/** Seçilen hizmetlerin hepsini yapan personel (hizmet listesi boş olan herkes yapar) */
export function uygunPersonel<T extends { hizmetler?: string[] }>(personel: T[], hizmetAdlari: string[]): T[] {
  return personel.filter((p) => !p.hizmetler?.length || hizmetAdlari.every((h) => p.hizmetler!.includes(h)));
}

export function gunSlotlari(
  saatler: string[],
  ayar: RandevuAyar,
  iso: string,
  sureDk: number,
  dolu: DoluAralik[],
  simdi: Date,
  kaynaklar?: KaynakTanim[],
): Slot[] {
  const aralik = gunAraligi(saatler, iso);
  if (!aralik || ayar.kapaliTarihler.includes(iso)) return [];
  const [bas, bit] = aralik;
  const adim = Math.max(5, ayar.slotDk || 30);
  const sure = Math.max(5, sureDk || ayar.varsayilanSureDk || 30);
  // "en az ... önceden" kuralı gün sınırını aşabilir (ör. 1 gün önce): mutlak dakika farkıyla karşılaştır
  const g = tarihOku(iso);
  const an = (dakika: number) => new Date(g.getFullYear(), g.getMonth(), g.getDate(), 0, dakika).getTime();
  const enErken = simdi.getTime() + (ayar.minOncedenDk || 0) * 60_000;
  const out: Slot[] = [];
  for (let t = bas; t + sure <= bit; t += adim) {
    if (an(t) < enErken) continue;
    out.push({ saat: saatYaz(t), bos: bosKaynak(dolu, iso, t, t + sure, ayar.kapasite, kaynaklar) !== null });
  }
  return out;
}
