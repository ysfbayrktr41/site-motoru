/* =====================================================================
   İşletme saati: her hesap (bugün / yarın, "şu an açık", boş saatler,
   panelde "bugün") ziyaretçinin cihaz saat diliminden BAĞIMSIZ olarak
   Europe/Istanbul'a göre yapılır. Sunucudaki randevu_olustur() da
   İstanbul saatini kullanır.

   istanbulSimdi() "duvar saati" taşıyan bir Date döndürür: getHours(),
   getDate() vb. İstanbul'daki saati verir. Bu Date'in mutlak zamanı
   (getTime) ziyaretçi yurtdışındaysa kayıktır; yalnızca takvim / saat
   hesabı için kullanın, sunucuya zaman damgası olarak göndermeyin.
   ===================================================================== */

export const ISLETME_SAAT_DILIMI = "Europe/Istanbul";

let bicimleyici: Intl.DateTimeFormat | null = null;

function parcalar(an: Date): Record<string, number> | null {
  try {
    bicimleyici ||= new Intl.DateTimeFormat("en-US", {
      timeZone: ISLETME_SAAT_DILIMI,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const o: Record<string, number> = {};
    for (const p of bicimleyici.formatToParts(an)) if (p.type !== "literal") o[p.type] = Number(p.value);
    if (o.hour === 24) o.hour = 0;
    return o;
  } catch {
    return null;
  }
}

/** İstanbul'daki şu anki tarih ve saat (duvar saati olarak) */
export function istanbulSimdi(an: Date = new Date()): Date {
  const p = parcalar(an);
  // Intl saat dilimi desteği yoksa (çok eski tarayıcı) Türkiye sabit UTC+3'tür (2016'dan beri yaz saati yok)
  if (!p) {
    const u = new Date(an.getTime() + 3 * 3600_000);
    return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), u.getUTCHours(), u.getUTCMinutes(), u.getUTCSeconds());
  }
  return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
}

/** Ziyaretçinin cihazı İstanbul saatinde değilse true (bilgi notu göstermek için) */
export function farkliSaatDilimi(an: Date = new Date()): boolean {
  const i = istanbulSimdi(an);
  return Math.abs(i.getTime() - an.getTime()) > 5 * 60_000;
}
