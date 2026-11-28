import { GUNLER } from "./bicim";

/* Çalışma saatleri: "09:00-20:00", "Kapalı", gece yarısını geçen "09:00-01:00" */

export interface GunSaat {
  acilis: string;
  kapanis: string;
  /** kapanış ertesi güne sarkıyor mu */
  gece: boolean;
}

export const dk = (t: string) => {
  const p = String(t).split(":");
  return +p[0] * 60 + (+p[1] || 0);
};

export const saatYaz = (m: number) =>
  String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

export function saatOku(v: string | null | undefined): GunSaat | null {
  const m = String(v || "").match(/(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/);
  if (!m) return null;
  let a = m[1].replace(".", ":");
  let k = m[2].replace(".", ":");
  if (a.length === 4) a = "0" + a;
  if (k.length === 4) k = "0" + k;
  return { acilis: a, kapanis: k, gece: dk(k) <= dk(a) };
}

export function saatleriOku(liste: string[]): (GunSaat | null)[] {
  const s = (liste || []).slice(0, 7).map(saatOku);
  while (s.length < 7) s.push(null);
  return s;
}

/** Pazartesi = 0 … Pazar = 6 */
export const gunIndex = (d: Date) => (d.getDay() + 6) % 7;

export interface AcikDurum {
  acik: boolean;
  kapanis?: string;
  sonraki?: string;
}

export function durum(SAAT: (GunSaat | null)[], now: Date): AcikDurum {
  const gi = gunIndex(now);
  const m = now.getHours() * 60 + now.getMinutes();
  const dun = SAAT[(gi + 6) % 7];
  if (dun && dun.gece && m < dk(dun.kapanis)) return { acik: true, kapanis: dun.kapanis };
  const bu = SAAT[gi];
  if (bu) {
    const a = dk(bu.acilis);
    const k = dk(bu.kapanis);
    if (m >= a && (bu.gece || m < k)) return { acik: true, kapanis: bu.kapanis };
    if (m < a) return { acik: false, sonraki: "bugün " + bu.acilis };
  }
  for (let i = 1; i <= 7; i++) {
    const g = SAAT[(gi + i) % 7];
    if (g) return { acik: false, sonraki: (i === 1 ? "yarın" : GUNLER[(gi + i) % 7]) + " " + g.acilis };
  }
  return { acik: false };
}

export function durumYazi(d: AcikDurum): string {
  return d.acik
    ? "Şu an açık · kapanış " + d.kapanis
    : "Şu an kapalı" + (d.sonraki ? " · açılış " + d.sonraki : "");
}
