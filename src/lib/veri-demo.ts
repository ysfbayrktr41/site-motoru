import { SITE } from "../site";
import type { DoluAralik, Icerik, Oge, OgeTur, Randevu, RandevuAyar, SeciliHizmet, Siparis } from "../tipler";
import { isoTarih, rakam, telefonGecerli, telefonNormal } from "./bicim";
import { BEKLENEN_SEMA } from "./ortam";
import { uuidMi, yeniUuid } from "./donustur";
import { bosKaynak, gunAraligi, uygunPersonel, type KaynakTanim } from "./randevu";
import { PERSONEL_KATEGORI } from "../kategoriler";
import { dk, saatYaz } from "./saat";
import { istanbulSimdi } from "./zaman";
import { VeriHatasi } from "./supabase";
import type { PanelSite, VeriKatmani } from "./veri";

/* =====================================================================
   DEMO MODU: Supabase anahtarı yokken her şey bu tarayıcının
   localStorage'ında tutulur. Başka cihaz/ziyaretçi bu verileri görmez.
   Kurulum yapmadan siteyi, randevu akışını ve paneli denemek içindir.
   ===================================================================== */

interface DemoDB {
  surum: 1;
  tohumlandi: boolean;
  icerik: Partial<Icerik>;
  ogeler: Partial<Record<OgeTur, Oge[]>>;
  saatler: string[];
  randevu: RandevuAyar;
  randevular: Randevu[];
  siparisler: Siparis[];
}

/** Sunucudaki randevu_kodu() ile aynı alfabe: 8 karakter, 0/O ve 1/I yok */
function demoKod(): string {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const b = new Uint8Array(8);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(b);
  else for (let i = 0; i < 8; i++) b[i] = Math.floor(Math.random() * 256);
  return Array.from(b, (x) => a[x % 32]).join("");
}

const kodTemizle = (k: string) => k.toUpperCase().replace(/[^A-Z0-9]/g, "");

const ANAHTAR = `site-motoru-demo:${SITE.slug}`;
const OTURUM = `site-motoru-demo-oturum:${SITE.slug}`;
const SITE_ID = "demo-" + SITE.slug;

const bekle = (ms = 250) => new Promise((r) => setTimeout(r, ms));

function ornekRandevular(): Randevu[] {
  // Takvim boş görünmesin diye yarına ve sonraki açık güne birkaç örnek kayıt
  const out: Randevu[] = [];
  const hizmetler = SITE.ogeler.hizmet || [];
  const isimler = ["Ayşe Yılmaz", "Mehmet Kaya", "Zeynep Demir", "Emre Çelik"];
  let eklenen = 0;
  for (let i = 1; i <= 7 && eklenen < 4; i++) {
    const d = istanbulSimdi();
    d.setDate(d.getDate() + i);
    const iso = isoTarih(d);
    const aralik = gunAraligi(SITE.saatler, iso);
    if (!aralik) continue;
    for (const ek of [60, 180]) {
      const t = aralik[0] + ek;
      const h = hizmetler[eklenen % Math.max(1, hizmetler.length)];
      const sure = h?.sure || SITE.randevu.varsayilanSureDk;
      if (t + sure > aralik[1]) continue;
      out.push({
        id: yeniUuid(),
        oge_id: h?.id || null,
        hizmet_ad: h?.ad || null,
        hizmetler: h ? [{ id: h.id || null, ad: h.ad, sure_dk: sure, fiyat: h.fiyat == null ? null : String(h.fiyat) }] : [],
        kaynak: "site",
        kaynak_no: 1 + (eklenen % Math.max(1, SITE.randevu.kapasite)),
        tarih: iso,
        saat: saatYaz(t),
        sure_dk: sure,
        kisi_sayisi: ["kafe", "restoran"].includes(SITE.kategori) ? 2 + eklenen : null,
        musteri_ad: isimler[eklenen],
        telefon: "0532 000 00 0" + eklenen,
        musteri_notu: eklenen === 0 ? "Örnek kayıt (demo)" : null,
        ek: null,
        durum: eklenen === 1 ? "onaylandi" : "bekliyor",
        goruldu: eklenen > 1,
        isletme_notu: null,
        created_at: new Date(Date.now() - eklenen * 3600_000).toISOString(),
      });
      eklenen++;
    }
  }
  return out;
}

function ornekSiparisler(): Siparis[] {
  const d = istanbulSimdi();
  d.setDate(d.getDate() + 3);
  return [
    {
      id: yeniUuid(),
      tur: SITE.kategori === "cicekci" ? "cicek" : SITE.kategori === "firin" ? "firin" : "pasta",
      detay:
        SITE.kategori === "cicekci"
          ? { Buket: "Mevsim buketi", Alıcı: "Elif Hanım", Adres: "Örnek Mah. No:1, İzmit", "Saat aralığı": "12:00–15:00" }
          : { Ürün: "Doğum günü pastası", "Kişi / miktar": "10–12 kişilik", Teslimat: "Gelip alacağım" },
      musteri_ad: "Örnek Müşteri",
      telefon: "0532 000 00 09",
      teslim_tarihi: isoTarih(d),
      durum: "yeni",
      goruldu: false,
      isletme_notu: null,
      created_at: new Date().toISOString(),
    },
  ];
}

function oku(): DemoDB {
  if (typeof window === "undefined") throw new Error("demo yalnızca tarayıcıda");
  try {
    const s = localStorage.getItem(ANAHTAR);
    if (s) {
      const db = JSON.parse(s) as DemoDB;
      if (db.surum === 1) return db;
    }
  } catch {
    /* bozuk veri: sıfırla */
  }
  const db: DemoDB = {
    surum: 1,
    tohumlandi: false,
    icerik: {},
    ogeler: {},
    saatler: SITE.saatler,
    randevu: SITE.randevu,
    randevular: ornekRandevular(),
    siparisler: ornekSiparisler(),
  };
  yaz(db);
  return db;
}

function yaz(db: DemoDB) {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(db));
  } catch {
    /* kota dolu */
  }
}

function demoBul(db: DemoDB, kod: string, tel4: string) {
  const k = kodTemizle(kod);
  const t4 = rakam(tel4);
  if (k.length !== 8 || t4.length !== 4) throw new VeriHatasi("kod_gecersiz");
  const r = db.randevular.find((x) => x.kod === k && (x.kaynak || "site") === "site" && telefonNormal(x.telefon).endsWith(t4));
  if (!r) throw new VeriHatasi("kod_gecersiz");
  return r;
}

const doluHesapla = (db: DemoDB, bas: string, bit: string): DoluAralik[] =>
  db.randevular
    .filter((r) => r.durum !== "iptal" && r.tarih >= bas && r.tarih <= bit)
    .map((r) => ({
      tarih: r.tarih,
      baslangic: r.saat,
      bitis: saatYaz(Math.min(24 * 60, dk(r.saat) + r.sure_dk)),
      kaynak_no: r.kaynak_no || 1,
    }));

/** Günlük sipariş kapasitesi dolmuş teslim günleri */
function doluTeslim(db: DemoDB, bas: string, bit: string): string[] {
  const kap = Number((db.tohumlandi ? db.icerik.siparisKapasite : SITE.icerik.siparisKapasite) || 0);
  if (!kap) return [];
  const sayac = new Map<string, number>();
  for (const s of db.siparisler)
    if (s.durum !== "iptal" && s.teslim_tarihi && s.teslim_tarihi >= bas && s.teslim_tarihi <= bit)
      sayac.set(s.teslim_tarihi, (sayac.get(s.teslim_tarihi) || 0) + 1);
  return [...sayac].filter(([, n]) => n >= kap).map(([t]) => t).sort();
}

export const demoVeri: VeriKatmani = {
  demo: true,

  async siteYukle() {
    const db = oku();
    return {
      siteId: SITE_ID,
      tohumlandi: db.tohumlandi,
      icerik: db.tohumlandi ? db.icerik : {},
      ogeler: db.tohumlandi ? db.ogeler : null,
      saatler: db.tohumlandi ? db.saatler : null,
      randevu: db.randevu,
    };
  },

  async doluAraliklar(bas, bit) {
    await bekle(150);
    return doluHesapla(oku(), bas, bit);
  },

  async randevuOlustur(g) {
    await bekle(400);
    const db = oku();
    const ayar = db.randevu;
    if (!ayar.acik) throw new VeriHatasi("randevu_kapali");
    if (g.ad.trim().length < 2) throw new VeriHatasi("bilgi_eksik");
    if (!telefonGecerli(g.telefon)) throw new VeriHatasi("telefon_gecersiz");
    if (g.hizmetler.length > 6) throw new VeriHatasi("hizmet_cok");
    // sunucudaki kötüye kullanım sınırlarının aynısı
    const tel = telefonNormal(g.telefon);
    const bugun = isoTarih(istanbulSimdi());
    const ayniTel = db.randevular.filter((r) => (r.kaynak || "site") === "site" && telefonNormal(r.telefon) === tel);
    if (
      ayniTel.filter((r) => r.durum === "bekliyor" && r.tarih >= bugun).length >= 3 ||
      ayniTel.filter((r) => isoTarih(istanbulSimdi(new Date(r.created_at))) === bugun).length >= 5
    )
      throw new VeriHatasi("cok_fazla_talep");
    // Sunucudaki randevu_olustur() ile aynı kural: süre listedeki öğeden, istemciden değil
    const liste = (db.tohumlandi ? db.ogeler : SITE.ogeler)[SITE.kategori === "emlak" ? "ilan" : "hizmet"] || [];
    const secilen: SeciliHizmet[] = [];
    for (const h of g.hizmetler) {
      const o = h.id ? liste.find((x) => x.id === h.id) : undefined;
      if (o) {
        if (secilen.some((x) => x.id === o.id)) continue;
        secilen.push({
          id: o.id || null,
          ad: o.no ? `${o.no} · ${o.ad}` : o.ad,
          sure_dk: o.sure || ayar.varsayilanSureDk,
          fiyat: o.fiyat == null || o.fiyat === "" ? null : String(o.fiyat),
          fiyat_tipi: o.fiyatTipi || null,
        });
      } else if (db.tohumlandi && h.id && uuidMi(h.id)) {
        throw new VeriHatasi("hizmet_gecersiz");
      } else {
        const ad = h.ad.trim().slice(0, 120);
        if (!ad) throw new VeriHatasi("bilgi_eksik");
        secilen.push({ id: null, ad, sure_dk: ayar.varsayilanSureDk });
      }
    }
    const sure = secilen.length ? secilen.reduce((t, x) => t + x.sure_dk, 0) : ayar.varsayilanSureDk;
    if (sure > 720) throw new VeriHatasi("sure_cok");
    const bas = dk(g.saat);
    const aralik = gunAraligi(db.saatler, g.tarih);
    if (aralik && bas + sure > aralik[1]) throw new VeriHatasi("saat_gecersiz");
    // personel bazlı randevu (sunucudaki randevu_olustur() ile aynı kural)
    const personel = PERSONEL_KATEGORI.includes(SITE.kategori)
      ? ((db.tohumlandi ? db.icerik.personel : SITE.icerik.personel) || []).filter((p) => p.ad && p.no >= 1)
      : [];
    let kaynaklar: KaynakTanim[] | undefined;
    if (personel.length) {
      const uygun = uygunPersonel(personel, secilen.map((x) => x.ad)).filter((p) => !g.personelNo || p.no === g.personelNo);
      if (g.personelNo && !uygun.length) throw new VeriHatasi("personel_uygun_degil");
      kaynaklar = uygun.map((p) => ({ no: p.no, saatler: p.saatler?.length ? p.saatler : undefined }));
    }
    const k = bosKaynak(doluHesapla(db, g.tarih, g.tarih), g.tarih, bas, bas + sure, ayar.kapasite, kaynaklar);
    if (k === null) throw new VeriHatasi("dolu");
    const hizmetAd = secilen.length ? secilen.map((x) => x.ad).join(", ").slice(0, 200) : null;
    const kod = demoKod();
    const r: Randevu = {
      id: yeniUuid(),
      kod,
      oge_id: secilen.find((x) => x.id)?.id || null,
      hizmet_ad: hizmetAd,
      hizmetler: secilen,
      kaynak: "site",
      tarih: g.tarih,
      saat: g.saat,
      sure_dk: sure,
      kaynak_no: k,
      kisi_sayisi: g.kisiSayisi,
      musteri_ad: g.ad.trim(),
      telefon: g.telefon.trim(),
      musteri_notu: g.not || null,
      ek: Object.keys(g.ek).length ? g.ek : null,
      durum: "bekliyor",
      goruldu: false,
      isletme_notu: null,
      created_at: new Date().toISOString(),
    };
    db.randevular.push(r);
    yaz(db);
    return { id: r.id, hizmetAd, sureDk: sure, hizmetler: secilen, kod, kaynakNo: k };
  },

  async randevuSorgula(kod, tel4) {
    await bekle(300);
    const r = demoBul(oku(), kod, tel4);
    return {
      tarih: r.tarih,
      saat: r.saat,
      sureDk: r.sure_dk,
      hizmetAd: r.hizmet_ad,
      durum: r.durum,
      musteriIptal: !!r.musteri_iptal_at,
      gecmis: r.tarih + "T" + r.saat < isoTarih(istanbulSimdi()) + "T" + istanbulSimdi().toTimeString().slice(0, 5),
    };
  },

  async randevuIptal(kod, tel4) {
    await bekle(300);
    const db = oku();
    const r = demoBul(db, kod, tel4);
    const simdi = istanbulSimdi();
    if (r.durum === "iptal" || r.tarih + "T" + r.saat < isoTarih(simdi) + "T" + simdi.toTimeString().slice(0, 5))
      throw new VeriHatasi("iptal_gecmis");
    r.durum = "iptal";
    r.musteri_iptal_at = new Date().toISOString();
    r.goruldu = false;
    yaz(db);
    return { tarih: r.tarih, saat: r.saat };
  },

  async doluTeslimGunleri(bas, bit) {
    await bekle(100);
    return doluTeslim(oku(), bas, bit);
  },

  async siparisOlustur(g) {
    await bekle(400);
    if (g.ad.trim().length < 2) throw new VeriHatasi("bilgi_eksik");
    if (!telefonGecerli(g.telefon)) throw new VeriHatasi("telefon_gecersiz");
    const db = oku();
    // sunucudaki siparis_olustur() ile aynı: kategori, hazırlık süresi, günlük kapasite
    const emlak = SITE.kategori === "emlak";
    if (!["pastane", "firin", "cicekci", "emlak"].includes(SITE.kategori) || (emlak && g.tur !== "ilan"))
      throw new VeriHatasi("siparis_kapali");
    if (g.teslimTarihi && (SITE.kategori === "pastane" || SITE.kategori === "firin")) {
      const urunId = g.detay.urun_id;
      const liste = (db.tohumlandi ? db.ogeler : SITE.ogeler).urun || [];
      const hazirlik = Number(liste.find((o) => o.id === urunId)?.hazirlik) || 0;
      const enErken = istanbulSimdi();
      enErken.setDate(enErken.getDate() + hazirlik);
      if (g.teslimTarihi < isoTarih(enErken)) throw new VeriHatasi("hazirlik_yetmez");
      if (doluTeslim(db, g.teslimTarihi, g.teslimTarihi).length) throw new VeriHatasi("teslim_dolu");
    }
    const s: Siparis = {
      id: yeniUuid(),
      tur: g.tur,
      detay: g.detay,
      musteri_ad: g.ad.trim(),
      telefon: g.telefon.trim(),
      teslim_tarihi: g.teslimTarihi,
      durum: "yeni",
      goruldu: false,
      isletme_notu: null,
      created_at: new Date().toISOString(),
    };
    db.siparisler.unshift(s);
    yaz(db);
    return { id: s.id };
  },

  /* ------------------------------ panel ------------------------------ */

  async oturum() {
    try {
      return localStorage.getItem(OTURUM) ? { email: "demo@site-motoru" } : null;
    } catch {
      return null;
    }
  },

  async girisYap() {
    await bekle(200);
    localStorage.setItem(OTURUM, "1");
  },

  async cikisYap() {
    localStorage.removeItem(OTURUM);
  },

  async sahipSitesi(): Promise<PanelSite> {
    const db = oku();
    return { id: SITE_ID, kategori: SITE.kategori, ayarlar: { ...db.icerik, __tohum: db.tohumlandi } };
  },

  async semaSurumu() {
    return BEKLENEN_SEMA;
  },

  async gorselYukle(_siteId, dosya) {
    // Demo: fotoğraf bu tarayıcıda (localStorage) data: adresi olarak durur; kota küçük olduğu için sınır var
    if (dosya.size > 450_000) throw new VeriHatasi("depo_buyuk");
    await bekle(300);
    return await new Promise<string>((coz, red) => {
      const o = new FileReader();
      o.onload = () => coz(String(o.result));
      o.onerror = () => red(new VeriHatasi("gorsel_okunamadi"));
      o.readAsDataURL(dosya);
    });
  },

  async panelVerisi() {
    const db = oku();
    return { ogeler: db.ogeler, saatler: db.tohumlandi ? db.saatler : null, randevu: db.randevu };
  },

  async icerikKaydet(_siteId, ayarlar) {
    await bekle();
    const db = oku();
    const { __tohum, ...icerik } = ayarlar;
    db.icerik = icerik;
    if (__tohum) db.tohumlandi = true;
    yaz(db);
  },

  async ogeleriKaydet(_siteId, tur, ogeler) {
    await bekle();
    const db = oku();
    const kayitli = ogeler.map((o) => ({ ...o, id: o.id && !o.id.startsWith(tur + "-") ? o.id : yeniUuid() }));
    db.ogeler[tur] = kayitli;
    yaz(db);
    return kayitli;
  },

  async saatleriKaydet(_siteId, saatler) {
    await bekle();
    const db = oku();
    db.saatler = saatler;
    yaz(db);
  },

  async randevuAyarKaydet(_siteId, ayar) {
    await bekle();
    const db = oku();
    db.randevu = ayar;
    yaz(db);
  },

  async randevular(_siteId, basTarih) {
    await bekle(150);
    return oku()
      .randevular.filter((r) => r.tarih >= basTarih)
      .map((r) => ({ ...r, kaynak: r.kaynak || "site", kaynak_no: r.kaynak_no || 1 }))
      .sort((a, b) => (a.tarih + a.saat).localeCompare(b.tarih + b.saat));
  },

  async saatKapat(_siteId, g) {
    await bekle(200);
    const db = oku();
    const kap = Math.max(1, db.randevu.kapasite);
    const bas = dk(g.bas);
    const bit = g.bit === "24:00" || g.bit === "00:00" ? 24 * 60 : dk(g.bit);
    if (bit - bas < 5) throw new VeriHatasi("bilgi_eksik");
    const kaynaklar = g.kaynakNo ? [g.kaynakNo] : Array.from({ length: kap }, (_, i) => i + 1);
    const gunun = (k: number) =>
      db.randevular
        .filter((r) => r.durum !== "iptal" && r.tarih === g.tarih && (r.kaynak_no || 1) === k)
        .map((r) => ({ b: dk(r.saat), s: dk(r.saat) + r.sure_dk, kaynak: r.kaynak || "site" }))
        .filter((x) => x.b < bit && bas < x.s)
        .sort((a, b) => a.b - b.b);
    const yeni = (k: number, b: number, sure: number, alan: Partial<Randevu>): Randevu => ({
      id: yeniUuid(),
      oge_id: null,
      hizmet_ad: null,
      hizmetler: [],
      kaynak: "blok",
      tarih: g.tarih,
      saat: saatYaz(b),
      sure_dk: sure,
      kaynak_no: k,
      kisi_sayisi: null,
      musteri_ad: "",
      telefon: "",
      musteri_notu: null,
      ek: null,
      durum: "onaylandi",
      goruldu: true,
      isletme_notu: g.not?.trim() || null,
      created_at: new Date().toISOString(),
      ...alan,
    });
    const ad = g.ad?.trim();
    if (ad) {
      // telefon randevusu: tek kaynak
      if (ad.length < 2 || (g.telefon?.trim() && rakam(g.telefon).length < 10) || bit - bas > 720) throw new VeriHatasi("bilgi_eksik");
      const k = kaynaklar.find((x) => gunun(x).length === 0);
      if (!k) throw new VeriHatasi("dolu");
      db.randevular.push(yeni(k, bas, bit - bas, { kaynak: "elle", musteri_ad: ad.slice(0, 100), telefon: g.telefon?.trim() || "" }));
      yaz(db);
      return { eklenen: 1, atlanan: 0 };
    }
    let eklenen = 0;
    let atlanan = 0;
    const parca = (k: number, b: number, s: number) => {
      for (let t = b; s - t >= 5; ) {
        const n = Math.min(720, s - t);
        db.randevular.push(yeni(k, t, n, {}));
        t += n;
        eklenen++;
      }
    };
    for (const k of kaynaklar) {
      let t = bas;
      for (const x of gunun(k)) {
        if (x.b > t) parca(k, t, Math.min(x.b, bit));
        if (x.kaynak !== "blok") atlanan++;
        t = Math.max(t, x.s);
      }
      if (t < bit) parca(k, t, bit);
    }
    yaz(db);
    return { eklenen, atlanan };
  },

  async saatAc(_siteId, g) {
    await bekle(200);
    const db = oku();
    const bas = dk(g.bas);
    const bit = g.bit === "24:00" || g.bit === "00:00" ? 24 * 60 : dk(g.bit);
    let acilan = 0;
    const kalan: Randevu[] = [];
    for (const r of db.randevular) {
      const b = dk(r.saat);
      const s = b + r.sure_dk;
      const hedef =
        r.kaynak === "blok" && r.durum !== "iptal" && r.tarih === g.tarih &&
        (!g.kaynakNo || (r.kaynak_no || 1) === g.kaynakNo) && b < bit && bas < s;
      if (!hedef) {
        kalan.push(r);
        continue;
      }
      acilan++;
      if (b < bas && bas - b >= 5) kalan.push({ ...r, id: yeniUuid(), sure_dk: bas - b });
      if (s > bit && s - bit >= 5) kalan.push({ ...r, id: yeniUuid(), saat: saatYaz(bit), sure_dk: s - bit });
    }
    db.randevular = kalan;
    yaz(db);
    return { acilan };
  },

  async randevuGuncelle(id, alanlar) {
    const db = oku();
    const r = db.randevular.find((x) => x.id === id);
    if (!r) return;
    if (alanlar.durum && alanlar.durum !== "iptal" && r.durum === "iptal") {
      // iptalden geri alırken çakışma kontrolü (veritabanındaki kısıtın karşılığı)
      const digerleri = db.randevular.filter((x) => x.id !== id);
      const k = bosKaynak(
        doluHesapla({ ...db, randevular: digerleri }, r.tarih, r.tarih),
        r.tarih,
        dk(r.saat),
        dk(r.saat) + r.sure_dk,
        db.randevu.kapasite,
      );
      if (k === null) throw new VeriHatasi("Bu saat başka bir randevuyla dolu; geri alınamaz.");
      r.kaynak_no = k;
    }
    Object.assign(r, alanlar);
    yaz(db);
  },

  async siparisler() {
    await bekle(150);
    return oku().siparisler;
  },

  async siparisGuncelle(id, alanlar) {
    const db = oku();
    const s = db.siparisler.find((x) => x.id === id);
    if (s) Object.assign(s, alanlar);
    yaz(db);
  },

  async gorulduYap(_siteId, tablo, idler) {
    const db = oku();
    const liste: { id: string; goruldu: boolean }[] = tablo === "appointments" ? db.randevular : db.siparisler;
    liste.forEach((x) => {
      if (idler.includes(x.id)) x.goruldu = true;
    });
    yaz(db);
  },
};

/** Demo verilerini sıfırlamak için (panelde buton) */
export function demoSifirla() {
  try {
    localStorage.removeItem(ANAHTAR);
  } catch {
    /* yok say */
  }
}
