/* Ortam değişkenleri. NEXT_PUBLIC_ ile başlayanlar build sırasında koda gömülür. */

export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
export const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();

/** Supabase anahtarları yoksa site demo modunda çalışır (veriler localStorage'da). */
export const DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;

export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
export const BUILD_NO = process.env.NEXT_PUBLIC_BUILD_NO || "1";

/** Herkese açık vitrin demosunun kök adresi (scripts/vitrin.mjs doldurur). Doluyken örnek numaralara arama / WhatsApp açılmaz. */
export const VITRIN = (process.env.NEXT_PUBLIC_VITRIN || "").replace(/\/+$/, "");

/** Site içi link: yol("/randevu/") → "/alt-klasor/randevu/" */
export const yol = (p: string) => BASE_PATH + p;

/** Bu kodun beklediği veritabanı şema sürümü (supabase/schema.sql > sema_surumu()) */
export const BEKLENEN_SEMA = 4;
