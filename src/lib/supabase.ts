import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./ortam";

/* =====================================================================
   Küçük Supabase istemcisi (bağımlılıksız): Auth (e-posta + şifre),
   PostgREST tablo istekleri ve RPC. Sadece tarayıcıda çalışır.
   Yalnızca anon (public) anahtar kullanılır; yetkiyi RLS belirler.
   ===================================================================== */

const OTURUM_ANAHTARI = "site-motoru-oturum";

export interface Oturum {
  access_token: string;
  refresh_token: string;
  expires_at: number; // saniye (unix)
  user: { id: string; email?: string };
}

export class VeriHatasi extends Error {
  kod?: string;
  durum?: number;
  constructor(mesaj: string, kod?: string, durum?: number) {
    super(mesaj);
    this.kod = kod;
    this.durum = durum;
  }
}

function oturumOku(): Oturum | null {
  try {
    const s = localStorage.getItem(OTURUM_ANAHTARI);
    return s ? (JSON.parse(s) as Oturum) : null;
  } catch {
    return null;
  }
}

function oturumYaz(o: Oturum | null) {
  try {
    if (o) localStorage.setItem(OTURUM_ANAHTARI, JSON.stringify(o));
    else localStorage.removeItem(OTURUM_ANAHTARI);
  } catch {
    /* gizli sekme vb. */
  }
}

/** İstek zaman aşımı: yavaş 3G'de 20 sn bekler, sonra "zaman_asimi" hatası verir */
const ZAMAN_ASIMI_MS = 20_000;

async function istek(url: string, init: RequestInit, ms = ZAMAN_ASIMI_MS): Promise<Response> {
  const kontrol = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = kontrol ? setTimeout(() => kontrol.abort(), ms) : undefined;
  try {
    return await fetch(url, { ...init, signal: kontrol?.signal });
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw new VeriHatasi("zaman_asimi", "zaman_asimi", 0);
    throw e;
  } finally {
    if (t) clearTimeout(t);
  }
}

async function cevapOku(r: Response): Promise<unknown> {
  const metin = await r.text();
  let veri: unknown = null;
  try {
    veri = metin ? JSON.parse(metin) : null;
  } catch {
    veri = metin;
  }
  if (!r.ok) {
    const v = (veri || {}) as Record<string, string>;
    const mesaj = v.message || v.msg || v.error_description || v.error || `İstek başarısız (${r.status})`;
    throw new VeriHatasi(String(mesaj), v.code || v.error_code, r.status);
  }
  return veri;
}

/* ------------------------------ Auth ------------------------------ */

function oturumKaydet(v: Record<string, unknown>): Oturum {
  const o: Oturum = {
    access_token: String(v.access_token),
    refresh_token: String(v.refresh_token),
    expires_at: Number(v.expires_at) || Math.floor(Date.now() / 1000) + Number(v.expires_in || 3600),
    user: v.user as Oturum["user"],
  };
  oturumYaz(o);
  return o;
}

export async function girisYap(email: string, sifre: string): Promise<Oturum> {
  const r = await istek(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: sifre }),
  });
  try {
    return oturumKaydet((await cevapOku(r)) as Record<string, unknown>);
  } catch (e) {
    if (e instanceof VeriHatasi && (e.durum === 400 || e.kod === "invalid_credentials")) {
      throw new VeriHatasi("E-posta ya da şifre hatalı.", e.kod, e.durum);
    }
    throw e;
  }
}

async function yenile(o: Oturum): Promise<Oturum | null> {
  const r = await istek(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: o.refresh_token }),
  });
  if (!r.ok) {
    // Sadece yenileme anahtarı gerçekten geçersizse oturumu sil. Sunucu uyuyorsa / 5xx ise
    // oturum kalsın: bağlantı gelince yeniden denenir.
    if (r.status >= 500) throw new VeriHatasi(`İstek başarısız (${r.status})`, undefined, r.status);
    // Başka bir sekme aynı anda yenilediyse yeni oturum localStorage'dadır
    const guncel = oturumOku();
    if (guncel && guncel.refresh_token !== o.refresh_token && guncel.expires_at - 60 > Date.now() / 1000) return guncel;
    oturumYaz(null);
    return null;
  }
  return oturumKaydet((await r.json()) as Record<string, unknown>);
}

let yenilemeSurer: Promise<Oturum | null> | null = null;

/** Geçerli oturum (süresi dolmak üzereyse yeniler). Yoksa null. */
export async function oturum(): Promise<Oturum | null> {
  const o = oturumOku();
  if (!o) return null;
  if (o.expires_at - 60 > Date.now() / 1000) return o;
  if (!yenilemeSurer) yenilemeSurer = yenile(o).finally(() => (yenilemeSurer = null));
  return yenilemeSurer;
}

export async function cikisYap() {
  const o = oturumOku();
  oturumYaz(null);
  if (!o) return;
  try {
    await istek(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${o.access_token}` },
    });
  } catch {
    /* önemli değil */
  }
}

/* --------------------------- REST / RPC --------------------------- */

async function basliklar(yetkili: boolean, ek?: Record<string, string>) {
  const h: Record<string, string> = { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json", ...ek };
  const o = yetkili ? await oturum() : null;
  if (yetkili && !o) throw new VeriHatasi("Oturum süresi doldu. Tekrar giriş yapın.", "oturum_yok", 401);
  // Ziyaretçi isteklerinde sadece apikey gönderilir (yeni "publishable" anahtarlar JWT değildir)
  if (o) h.Authorization = `Bearer ${o.access_token}`;
  return h;
}

/** Tablo isteği. yol: "items?site_id=eq.xxx&select=*" */
export async function rest<T = unknown>(
  yol: string,
  secenek: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    govde?: unknown;
    yetkili?: boolean;
    donus?: boolean;
    /** POST: aynı id varsa güncelle */
    upsert?: boolean;
  } = {},
): Promise<T> {
  const ek: Record<string, string> = {};
  if (secenek.method && secenek.method !== "GET") {
    const p = [secenek.donus === false ? "return=minimal" : "return=representation"];
    if (secenek.upsert) p.unshift("resolution=merge-duplicates");
    ek.Prefer = p.join(",");
  }
  const r = await istek(`${SUPABASE_URL}/rest/v1/${yol}`, {
    method: secenek.method || "GET",
    headers: await basliklar(secenek.yetkili ?? true, ek),
    body: secenek.govde === undefined ? undefined : JSON.stringify(secenek.govde),
  });
  return (await cevapOku(r)) as T;
}

export async function rpc<T = unknown>(fn: string, argumanlar: Record<string, unknown>, yetkili = false): Promise<T> {
  const r = await istek(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: await basliklar(yetkili),
    body: JSON.stringify(argumanlar),
  });
  return (await cevapOku(r)) as T;
}

export const esit = (v: string) => "eq." + encodeURIComponent(v);

/* ----------------------------- Storage ----------------------------- */

export const GORSEL_KOVASI = "site-gorselleri";

export const depoAdresi = (yol: string) => `${SUPABASE_URL}/storage/v1/object/public/${GORSEL_KOVASI}/${yol}`;

/** Dosyayı Storage'a yükler (sahip oturumu gerekir), herkese açık adresini döndürür */
export async function depoyaYukle(yol: string, dosya: Blob): Promise<string> {
  const h = await basliklar(true);
  h["Content-Type"] = dosya.type || "application/octet-stream";
  h["x-upsert"] = "false";
  h["cache-control"] = "max-age=31536000";
  const r = await istek(`${SUPABASE_URL}/storage/v1/object/${GORSEL_KOVASI}/${yol}`, { method: "POST", headers: h, body: dosya }, 60_000);
  try {
    await cevapOku(r);
  } catch (e) {
    const m = e instanceof Error ? e.message : String(e);
    if (/bucket not found/i.test(m) || (e as VeriHatasi).durum === 404) throw new VeriHatasi("depo_yok", "depo_yok", 404);
    if (/row-level security|policy|Unauthorized/i.test(m) || (e as VeriHatasi).durum === 403) throw new VeriHatasi("depo_yetki", "depo_yetki", 403);
    if (/too large|maximum allowed size|Payload too large/i.test(m) || (e as VeriHatasi).durum === 413) throw new VeriHatasi("depo_buyuk", "depo_buyuk", 413);
    throw e;
  }
  return depoAdresi(yol);
}
