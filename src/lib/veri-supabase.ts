import { SITE } from "../site";
import type { CanliVeri, DoluAralik, Randevu, SeciliHizmet, Siparis } from "../tipler";
import {
  ayarDbden,
  ayarDbye,
  ogeDbye,
  ogeleriGrupla,
  saatlerDbden,
  saatlerDbye,
  type AyarSatir,
  type ItemSatir,
  type SaatSatir,
} from "./donustur";
import { cikisYap, depoyaYukle, esit, girisYap, oturum, rest, rpc, VeriHatasi } from "./supabase";
import { yeniUuid } from "./donustur";
import type { PanelSite, RandevuSorgu, VeriKatmani } from "./veri";

/* Supabase uygulaması. Ziyaretçi işlemleri RPC ile, panel işlemleri RLS'li tablolarla. */

interface SiteVerisiCevap {
  site_id: string;
  kategori: string;
  ayarlar: Record<string, unknown> & { __tohum?: boolean };
  items: ItemSatir[];
  saatler: SaatSatir[];
  randevu: AyarSatir | null;
  guncellendi?: string | null;
}

/** schema.sql çalıştırılmamışsa fonksiyon bulunamaz (PostgREST PGRST202) */
const fonksiyonYok = (e: unknown) =>
  e instanceof VeriHatasi && (e.kod === "PGRST202" || /Could not find the function/i.test(e.message));

/** Panelde yüklenen listelerin "imzası": başka cihazda değişiklik olmuş mu diye kaydetmeden önce bakılır */
const listeImzalari = new Map<string, string>();
const imza = (satirlar: { id: string; updated_at?: string }[]) =>
  satirlar.map((r) => r.id + "@" + (r.updated_at || "")).sort().join("|");

const RANDEVU_ALANLARI_ESKI =
  "id,oge_id,hizmet_ad,tarih,saat,sure_dk,kisi_sayisi,musteri_ad,telefon,musteri_notu,ek,durum,goruldu,isletme_notu,created_at";
const RANDEVU_ALANLARI_V2 = RANDEVU_ALANLARI_ESKI + ",hizmetler,kaynak,kaynak_no";
const RANDEVU_ALANLARI = RANDEVU_ALANLARI_V2 + ",musteri_iptal_at,kod";
const SIPARIS_ALANLARI = "id,tur,detay,musteri_ad,telefon,teslim_tarihi,durum,goruldu,isletme_notu,created_at";

export const supabaseVeri: VeriKatmani = {
  demo: false,

  async siteYukle(): Promise<CanliVeri | null> {
    const v = await rpc<SiteVerisiCevap | null>("site_verisi", { p_slug: SITE.slug });
    if (!v) return null;
    const { __tohum, ...icerik } = v.ayarlar || {};
    const tohum = !!__tohum;
    return {
      siteId: v.site_id,
      tohumlandi: tohum,
      icerik: tohum ? icerik : {},
      ogeler: tohum ? ogeleriGrupla(v.items || []) : null,
      saatler: tohum ? saatlerDbden(v.saatler || []) : null,
      randevu: ayarDbden(v.randevu),
      guncellendi: v.guncellendi || null,
    };
  },

  async doluAraliklar(bas, bit): Promise<DoluAralik[]> {
    return rpc<DoluAralik[]>("dolu_araliklar", { p_slug: SITE.slug, p_bas: bas, p_bit: bit });
  },

  async randevuOlustur(g) {
    type Cevap = { id: string; hizmet_ad: string | null; sure_dk: number; hizmetler?: SeciliHizmet[]; kod?: string; kaynak_no?: number };
    const v3 = {
      p_slug: SITE.slug,
      p_hizmetler: g.hizmetler,
      p_tarih: g.tarih,
      p_saat: g.saat,
      p_kisi: g.kisiSayisi,
      p_ad: g.ad,
      p_telefon: g.telefon,
      p_not: g.not,
      p_ek: g.ek,
    };
    let r: Cevap;
    try {
      // sürüm 4: personel bazlı randevu (personel listesi yoksa parametre hiç gönderilmez)
      r = await rpc<Cevap>("randevu_olustur", g.personelNo === undefined ? v3 : { ...v3, p_personel: g.personelNo });
    } catch (e) {
      if (!fonksiyonYok(e)) throw e;
      if (g.personelNo !== undefined) {
        // veritabanı sürüm 3: personel bilinmiyor. "Fark etmez"de kapasiteye göre alınır; kişi seçildiyse kabul etmeyiz.
        console.warn("randevu_olustur personel parametresini bilmiyor; supabase/schema.sql'i (sürüm 4) çalıştırın.");
        if (g.personelNo !== null) throw e;
      }
      try {
        r = await rpc<Cevap>("randevu_olustur", v3);
      } catch (e2) {
        if (!fonksiyonYok(e2)) throw e2;
        // Veritabanında hâlâ sürüm 1 şeması var (schema.sql yeniden çalıştırılmamış): eski imzayla dene.
        // Eski fonksiyon tek hizmet bilir; seçilenlerin adları özet olarak yazılır, süre sunucuda varsayılandır.
        console.warn("randevu_olustur eski imzayla çağrıldı; supabase/schema.sql'i çalıştırın.");
        const ilkId = g.hizmetler.find((h) => h.id && /^[0-9a-f-]{36}$/i.test(h.id))?.id || null;
        r = await rpc<Cevap>("randevu_olustur", {
          p_slug: SITE.slug,
          p_oge_id: g.hizmetler.length === 1 ? ilkId : null,
          p_hizmet_ad: g.hizmetler.map((h) => h.ad).join(", ").slice(0, 200) || null,
          p_tarih: g.tarih,
          p_saat: g.saat,
          p_kisi: g.kisiSayisi,
          p_ad: g.ad,
          p_telefon: g.telefon,
          p_not: g.not,
          p_ek: g.ek,
        });
      }
    }
    return {
      id: r.id,
      hizmetAd: r.hizmet_ad,
      sureDk: r.sure_dk,
      hizmetler: r.hizmetler || [],
      kod: r.kod || null,
      kaynakNo: r.kaynak_no ?? undefined,
    };
  },

  async randevuSorgula(kod, tel4): Promise<RandevuSorgu> {
    const r = await rpc<{ tarih: string; saat: string; sure_dk: number; hizmet_ad: string | null; durum: RandevuSorgu["durum"]; musteri_iptal: boolean; gecmis: boolean }>(
      "randevu_sorgula",
      { p_slug: SITE.slug, p_kod: kod, p_tel4: tel4 },
    );
    return { tarih: r.tarih, saat: r.saat, sureDk: r.sure_dk, hizmetAd: r.hizmet_ad, durum: r.durum, musteriIptal: r.musteri_iptal, gecmis: r.gecmis };
  },

  async randevuIptal(kod, tel4) {
    return rpc<{ tarih: string; saat: string }>("randevu_iptal_et", { p_slug: SITE.slug, p_kod: kod, p_tel4: tel4 });
  },

  async doluTeslimGunleri(bas, bit) {
    try {
      const r = await rpc<{ tarih: string }[] | string[]>("dolu_teslim_gunleri", { p_slug: SITE.slug, p_bas: bas, p_bit: bit });
      return (r || []).map((x) => (typeof x === "string" ? x : x.tarih));
    } catch (e) {
      // schema.sql sürüm 4 çalıştırılmamış: kapasite sunucuda henüz uygulanmıyor
      if (fonksiyonYok(e)) return [];
      throw e;
    }
  },

  async siparisOlustur(g) {
    return rpc<{ id: string }>("siparis_olustur", {
      p_slug: SITE.slug,
      p_tur: g.tur,
      p_detay: g.detay,
      p_ad: g.ad,
      p_telefon: g.telefon,
      p_teslim: g.teslimTarihi,
    });
  },

  /* ------------------------------ panel ------------------------------ */

  async oturum() {
    const o = await oturum();
    return o ? { email: o.user?.email || "" } : null;
  },

  async girisYap(email, sifre) {
    await girisYap(email, sifre);
  },

  async cikisYap() {
    await cikisYap();
  },

  async sahipSitesi(): Promise<PanelSite | null> {
    const s = await rpc<PanelSite | null>("sahip_sitesi", { p_slug: SITE.slug }, true);
    return s || null;
  },

  async semaSurumu() {
    try {
      return Number(await rpc<number>("sema_surumu", {})) || 0;
    } catch (e) {
      if (fonksiyonYok(e)) return 0;
      throw e;
    }
  },

  async gorselYukle(siteId, dosya, uzanti) {
    const ad = `${Date.now().toString(36)}-${yeniUuid().slice(0, 8)}.${uzanti}`;
    return depoyaYukle(`${siteId}/${ad}`, dosya);
  },

  async panelVerisi(siteId) {
    const [items, saatler, ayar] = await Promise.all([
      rest<(ItemSatir & { updated_at?: string })[]>(
        `items?site_id=${esit(siteId)}&select=id,tur,sira,grup,ad,fiyat,aciklama,sure_dk,aktif,ek,updated_at&order=tur,sira`,
      ),
      rest<SaatSatir[]>(`opening_hours?site_id=${esit(siteId)}&select=gun,acilis,kapanis,kapali&order=gun`),
      rest<AyarSatir[]>(`appointment_settings?site_id=${esit(siteId)}&select=*`),
    ]);
    listeImzalari.clear();
    const turler = new Set(items.map((i) => i.tur));
    for (const t of turler) listeImzalari.set(t, imza(items.filter((i) => i.tur === t)));
    return { ogeler: ogeleriGrupla(items), saatler: saatlerDbden(saatler), randevu: ayarDbden(ayar[0]) };
  },

  async icerikKaydet(siteId, ayarlar) {
    await rest(`sites?id=${esit(siteId)}`, { method: "PATCH", govde: { ayarlar }, donus: false });
  },

  async ogeleriKaydet(siteId, tur, ogeler) {
    const imzaGetir = async () =>
      imza(await rest<{ id: string; updated_at: string }[]>(`items?site_id=${esit(siteId)}&tur=${esit(tur)}&select=id,updated_at`));
    // İki cihazda aynı anda açıksa: yüklendiğinden beri başka yerde değiştiyse üstüne yazma
    const simdiki = await imzaGetir();
    if (simdiki !== (listeImzalari.get(tur) || "")) throw new VeriHatasi("liste_degisti", "liste_degisti", 409);
    const satirlar = ogeler.map((o, i) => ogeDbye(o, tur, i, siteId));
    if (satirlar.length) {
      await rest(`items?on_conflict=id`, {
        method: "POST",
        govde: satirlar,
        donus: false,
        upsert: true,
      });
    }
    // Listeden çıkarılanları sil
    const idler = satirlar.map((s) => s.id);
    const filtre = idler.length ? `&id=not.in.(${idler.join(",")})` : "";
    await rest(`items?site_id=${esit(siteId)}&tur=${esit(tur)}${filtre}`, { method: "DELETE", donus: false });
    listeImzalari.set(tur, await imzaGetir());
    return satirlar.map((s, i) => ({ ...ogeler[i], id: s.id }));
  },

  async saatleriKaydet(siteId, saatler) {
    await rest(`opening_hours?site_id=${esit(siteId)}`, { method: "DELETE", donus: false });
    await rest(`opening_hours`, { method: "POST", govde: saatlerDbye(saatler, siteId), donus: false });
  },

  async randevuAyarKaydet(siteId, ayar) {
    await rest(`appointment_settings?on_conflict=site_id`, {
      method: "POST",
      govde: { site_id: siteId, ...ayarDbye(ayar) },
      donus: false,
      upsert: true,
    });
  },

  async randevular(siteId, basTarih) {
    const getir = (alanlar: string) =>
      rest<Randevu[]>(
        `appointments?site_id=${esit(siteId)}&tarih=gte.${basTarih}&select=${alanlar}&order=tarih.asc,saat.asc&limit=2000`,
      );
    let liste: Randevu[];
    // schema.sql henüz yeniden çalıştırılmadıysa yeni sütunlar yoktur: eski sütunlarla dene
    liste = [];
    let son: unknown;
    for (const alanlar of [RANDEVU_ALANLARI, RANDEVU_ALANLARI_V2, RANDEVU_ALANLARI_ESKI]) {
      try {
        liste = await getir(alanlar);
        son = null;
        break;
      } catch (e) {
        son = e;
        if (!(e instanceof VeriHatasi && e.durum === 400)) throw e;
        console.warn("appointments tablosunda yeni sütunlar yok; supabase/schema.sql'i yeniden çalıştırın.");
      }
    }
    if (son) throw son;
    return liste.map((r) => ({
      ...r,
      saat: r.saat.slice(0, 5),
      musteri_ad: r.musteri_ad || "",
      telefon: r.telefon || "",
      kaynak: r.kaynak || "site",
    }));
  },

  async saatKapat(siteId, g) {
    return rpc<{ eklenen: number; atlanan: number }>(
      "saat_kapat",
      {
        p_site: siteId,
        p_tarih: g.tarih,
        p_bas: g.bas,
        p_bit: g.bit,
        p_kaynak: g.kaynakNo,
        p_not: g.not?.trim() || null,
        p_ad: g.ad?.trim() || null,
        p_telefon: g.telefon?.trim() || null,
      },
      true,
    );
  },

  async saatAc(siteId, g) {
    return rpc<{ acilan: number }>(
      "saat_ac",
      { p_site: siteId, p_tarih: g.tarih, p_bas: g.bas, p_bit: g.bit, p_kaynak: g.kaynakNo },
      true,
    );
  },

  async randevuGuncelle(id, alanlar) {
    await rest(`appointments?id=${esit(id)}`, { method: "PATCH", govde: alanlar, donus: false });
  },

  async siparisler(siteId) {
    return rest<Siparis[]>(`orders?site_id=${esit(siteId)}&select=${SIPARIS_ALANLARI}&order=created_at.desc&limit=300`);
  },

  async siparisGuncelle(id, alanlar) {
    await rest(`orders?id=${esit(id)}`, { method: "PATCH", govde: alanlar, donus: false });
  },

  async gorulduYap(siteId, tablo, idler) {
    if (!idler.length) return;
    await rest(`${tablo}?site_id=${esit(siteId)}&id=in.(${idler.join(",")})`, {
      method: "PATCH",
      govde: { goruldu: true },
      donus: false,
    });
  },
};
