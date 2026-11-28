/* =====================================================================
   Türkiye resmi tatilleri (2026–2027). Panelde "Randevu ayarları > Tatil ve
   kapalı günler" bölümünde tek tıkla kapatmak için listelenir.

   Dini bayramlar her yıl değişir; tarihler Diyanet takvimine dayanan
   yayımlanmış listelerden alındı (kontrol: harbiyehukuk.com/yili-resmi-tatil-gunleri,
   cnnturk.com 2027 resmi tatiller, Kasım 2026). Arife günleri yarım gündür
   (13:00'ten sonra); listede ayrıca işaretlidir, varsayılan olarak seçilmez.
   2028 ve sonrası için bu listeye ekleme yapın.
   ===================================================================== */

export interface Tatil {
  /** İlk gün (YYYY-MM-DD) */
  tarih: string;
  /** Kaç gün sürer (bayramlar) */
  gun: number;
  ad: string;
  /** Arife: yarım gün (13:00'ten sonra) */
  yarim?: boolean;
}

export const TATILLER: Tatil[] = [
  { tarih: "2026-01-01", gun: 1, ad: "Yılbaşı" },
  { tarih: "2026-03-19", gun: 1, ad: "Ramazan Bayramı arifesi", yarim: true },
  { tarih: "2026-03-20", gun: 3, ad: "Ramazan Bayramı" },
  { tarih: "2026-04-23", gun: 1, ad: "Ulusal Egemenlik ve Çocuk Bayramı" },
  { tarih: "2026-05-01", gun: 1, ad: "Emek ve Dayanışma Günü" },
  { tarih: "2026-05-19", gun: 1, ad: "Atatürk'ü Anma, Gençlik ve Spor Bayramı" },
  { tarih: "2026-05-26", gun: 1, ad: "Kurban Bayramı arifesi", yarim: true },
  { tarih: "2026-05-27", gun: 4, ad: "Kurban Bayramı" },
  { tarih: "2026-07-15", gun: 1, ad: "Demokrasi ve Millî Birlik Günü" },
  { tarih: "2026-08-30", gun: 1, ad: "Zafer Bayramı" },
  { tarih: "2026-10-28", gun: 1, ad: "Cumhuriyet Bayramı arifesi", yarim: true },
  { tarih: "2026-10-29", gun: 1, ad: "Cumhuriyet Bayramı" },
  { tarih: "2027-01-01", gun: 1, ad: "Yılbaşı" },
  { tarih: "2027-03-08", gun: 1, ad: "Ramazan Bayramı arifesi", yarim: true },
  { tarih: "2027-03-09", gun: 3, ad: "Ramazan Bayramı" },
  { tarih: "2027-04-23", gun: 1, ad: "Ulusal Egemenlik ve Çocuk Bayramı" },
  { tarih: "2027-05-01", gun: 1, ad: "Emek ve Dayanışma Günü" },
  { tarih: "2027-05-15", gun: 1, ad: "Kurban Bayramı arifesi", yarim: true },
  // 19 Mayıs 2027 hem Kurban Bayramı'nın 4. günü hem Gençlik ve Spor Bayramı
  { tarih: "2027-05-16", gun: 4, ad: "Kurban Bayramı" },
  { tarih: "2027-07-15", gun: 1, ad: "Demokrasi ve Millî Birlik Günü" },
  { tarih: "2027-08-30", gun: 1, ad: "Zafer Bayramı" },
  { tarih: "2027-10-28", gun: 1, ad: "Cumhuriyet Bayramı arifesi", yarim: true },
  { tarih: "2027-10-29", gun: 1, ad: "Cumhuriyet Bayramı" },
];

/** Tatilin kapsadığı günler (YYYY-MM-DD) */
export function tatilGunleri(t: Tatil): string[] {
  const [y, m, d] = t.tarih.split("-").map(Number);
  return Array.from({ length: t.gun }, (_, i) => {
    const g = new Date(y, m - 1, d + i, 12);
    return `${g.getFullYear()}-${String(g.getMonth() + 1).padStart(2, "0")}-${String(g.getDate()).padStart(2, "0")}`;
  });
}

/** Bugünden sonraki (bitmemiş) tatiller, en fazla `gunSonra` gün ileriye kadar */
export function yaklasanTatiller(bugun: string, gunSonra = 400): Tatil[] {
  const [y, m, d] = bugun.split("-").map(Number);
  const sinir = new Date(y, m - 1, d + gunSonra, 12);
  const sinirIso = `${sinir.getFullYear()}-${String(sinir.getMonth() + 1).padStart(2, "0")}-${String(sinir.getDate()).padStart(2, "0")}`;
  return TATILLER.filter((t) => {
    const gunler = tatilGunleri(t);
    return gunler[gunler.length - 1] >= bugun && t.tarih <= sinirIso;
  });
}
