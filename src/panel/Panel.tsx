"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { KATEGORILER, PERSONEL_KATEGORI } from "../kategoriler";
import { SITE } from "../site";
import type { Icerik, Oge, OgeTur, Randevu, RandevuAyar, Siparis } from "../tipler";
import { isoTarih } from "../lib/bicim";
import { hataMesaji, hataTuru } from "../lib/donustur";
import { saatDisiRandevular } from "../lib/etki";
import { gorselKucult } from "../lib/gorsel";
import { BEKLENEN_SEMA, yol } from "../lib/ortam";
import { VeriHatasi } from "../lib/supabase";
import { istanbulSimdi } from "../lib/zaman";
import { veri, type PanelSite } from "../lib/veri";
import IcerikDuzen from "./IcerikDuzen";
import ListeDuzen from "./ListeDuzen";
import RandevuAyarDuzen from "./RandevuAyarDuzen";
import Randevular from "./Randevular";
import SaatDuzen from "./SaatDuzen";
import Takvim from "./Takvim";
import Siparisler from "./Siparisler";
import Ozet from "./Ozet";
import Tanitim from "./Tanitim";
import PersonelDuzen from "./PersonelDuzen";
import type { GorselYukleyici } from "./GorselAlani";

/* =====================================================================
   Yönetim paneli (/panel). İşletme sahibi e-posta + şifre ile girer;
   sadece kendi sitesinin verilerini görür (Supabase RLS).
   ===================================================================== */

type Sekme = "randevular" | "takvim" | "siparisler" | "ozet" | "bilgiler" | "tanitim" | "personel" | `liste-${OgeTur}` | "saatler" | "ayarlar";

const YENILEME_MS = 45_000;

export default function Panel() {
  const kat = KATEGORILER[SITE.kategori];
  const [hazir, setHazir] = useState(false);
  const [oturum, setOturum] = useState<{ email: string } | null>(null);
  const [site, setSite] = useState<PanelSite | null>(null);
  const [hata, setHata] = useState("");
  const [bildirim, setBildirim] = useState("");

  const [icerik, setIcerik] = useState<Icerik>(SITE.icerik);
  const [ogeler, setOgeler] = useState<Partial<Record<OgeTur, Oge[]>>>(SITE.ogeler);
  const [saatler, setSaatler] = useState<string[]>(SITE.saatler);
  const [ayar, setAyar] = useState<RandevuAyar>(SITE.randevu);
  const [randevular, setRandevular] = useState<Randevu[]>([]);
  const [siparisler, setSiparisler] = useState<Siparis[]>([]);
  const [sonYenileme, setSonYenileme] = useState<Date | null>(null);
  /** Veritabanındaki şema sürümü (schema.sql çalıştırılmamışsa BEKLENEN_SEMA'dan küçük) */
  const [semaSurumu, setSemaSurumu] = useState<number | null>(null);
  const [cevrimdisi, setCevrimdisi] = useState(false);
  /** Oturum süresi doldu: panel açık kalır (kaydedilmemiş değişiklik kaybolmasın), üstte giriş penceresi çıkar */
  const [oturumDustu, setOturumDustu] = useState(false);

  const sekmeler = useMemo(() => {
    const s: { id: Sekme; ad: string }[] = [];
    if (kat.randevu) s.push({ id: "randevular", ad: kat.randevu.kayitAdi === "rezervasyon" ? "Rezervasyonlar" : "Randevular" });
    if (kat.randevu) s.push({ id: "takvim", ad: "Takvim / saat kapat" });
    if (kat.siparis) s.push({ id: "siparisler", ad: "Siparişler" });
    if (SITE.kategori === "emlak") s.push({ id: "siparisler", ad: "İlan talepleri" });
    s.push({ id: "ozet", ad: "Özet" });
    s.push({ id: "bilgiler", ad: "Bilgiler" });
    kat.listeler.forEach((l) => s.push({ id: `liste-${l.tur}`, ad: l.baslik }));
    if (kat.randevu && PERSONEL_KATEGORI.includes(SITE.kategori)) s.push({ id: "personel", ad: "Personel" });
    s.push({ id: "tanitim", ad: "Tanıtım ve paylaşım" });
    s.push({ id: "saatler", ad: "Çalışma saatleri" });
    if (kat.randevu) s.push({ id: "ayarlar", ad: kat.randevu.kayitAdi === "rezervasyon" ? "Rezervasyon ayarları" : "Randevu ayarları" });
    return s;
  }, [kat]);
  const [sekme, setSekme] = useState<Sekme>(sekmeler[0].id);

  const bildir = useCallback((m: string) => {
    setBildirim(m);
    window.setTimeout(() => setBildirim((x) => (x === m ? "" : x)), 3500);
  }, []);

  /* ------------------------- kayıtları getir ------------------------- */
  const kayitlariGetir = useCallback(
    async (s: PanelSite) => {
      try {
        const d = istanbulSimdi();
        d.setDate(d.getDate() - 30);
        const [r, sp] = await Promise.all([
          kat.randevu ? veri.randevular(s.id, isoTarih(d)) : Promise.resolve([] as Randevu[]),
          kat.siparis || SITE.kategori === "emlak" ? veri.siparisler(s.id) : Promise.resolve([] as Siparis[]),
        ]);
        setRandevular(r);
        setSiparisler(sp);
        setSonYenileme(new Date());
      } catch (e) {
        if (hataTuru(e) === "oturum") setOturumDustu(true);
        else console.warn(e);
      }
    },
    [kat],
  );

  /* --------------------------- siteyi aç ---------------------------- */
  const siteyiAc = useCallback(async () => {
    setHata("");
    const s = await veri.sahipSitesi();
    if (!s) {
      setHata(
        `Bu hesap "${SITE.slug}" sitesine bağlı değil. Supabase'de sites tablosunda bu slug'ın owner_user_id alanını kontrol edin.`,
      );
      return;
    }
    const pv = await veri.panelVerisi(s.id);
    if (!s.ayarlar.__tohum) {
      // İlk giriş: config içeriğini veritabanına kopyala
      const kaydedilen: Partial<Record<OgeTur, Oge[]>> = {};
      for (const [tur, liste] of Object.entries(SITE.ogeler) as [OgeTur, Oge[]][]) {
        kaydedilen[tur] = await veri.ogeleriKaydet(s.id, tur, liste || []);
      }
      await veri.saatleriKaydet(s.id, SITE.saatler);
      if (kat.randevu) await veri.randevuAyarKaydet(s.id, SITE.randevu);
      await veri.icerikKaydet(s.id, { ...SITE.icerik, __tohum: true });
      s.ayarlar = { ...SITE.icerik, __tohum: true };
      setOgeler(kaydedilen);
      setSaatler(SITE.saatler);
      setAyar(SITE.randevu);
      bildir("İlk giriş: site.config.ts içeriği veritabanına kopyalandı. Artık buradan düzenleyebilirsiniz.");
    } else {
      setOgeler(pv.ogeler);
      setSaatler(pv.saatler || SITE.saatler);
      setAyar(pv.randevu || SITE.randevu);
    }
    const { __tohum: _t, ...ic } = s.ayarlar;
    void _t;
    setIcerik({ ...SITE.icerik, ...ic });
    setSite(s);
    // schema.sql güncel mi? (hata olursa uyarı göstermeyiz; panel yine çalışır)
    veri
      .semaSurumu()
      .then(setSemaSurumu)
      .catch(() => setSemaSurumu(null));
    await kayitlariGetir(s);
  }, [kat, bildir, kayitlariGetir]);

  useEffect(() => {
    (async () => {
      try {
        const o = await veri.oturum();
        setOturum(o);
        if (o) await siteyiAc();
      } catch (e) {
        setHata(hataMesaji(e, { panel: true }));
      } finally {
        setHazir(true);
      }
    })();
  }, [siteyiAc]);

  // internet kesilince şerit göster, gelince kayıtları yenile
  useEffect(() => {
    const kesildi = () => setCevrimdisi(true);
    const geldi = () => {
      setCevrimdisi(false);
      if (site) kayitlariGetir(site);
    };
    setCevrimdisi(typeof navigator !== "undefined" && navigator.onLine === false);
    window.addEventListener("offline", kesildi);
    window.addEventListener("online", geldi);
    return () => {
      window.removeEventListener("offline", kesildi);
      window.removeEventListener("online", geldi);
    };
  }, [site, kayitlariGetir]);

  // düzenli yenileme (yeni randevu / sipariş rozeti)
  useEffect(() => {
    if (!site) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible" && !oturumDustu) kayitlariGetir(site);
    }, YENILEME_MS);
    const gorununce = () => document.visibilityState === "visible" && kayitlariGetir(site);
    document.addEventListener("visibilitychange", gorununce);
    // Demo: site başka bir sekmede ya da vitrinde yan yana açıksa gelen talep hemen görünsün
    const depoDegisti = () => kayitlariGetir(site);
    if (veri.demo) window.addEventListener("storage", depoDegisti);
    return () => {
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", gorununce);
      window.removeEventListener("storage", depoDegisti);
    };
  }, [site, kayitlariGetir, oturumDustu]);

  const yeniRandevu = randevular.filter((r) => !r.goruldu).length;
  const yeniSiparis = siparisler.filter((s) => !s.goruldu).length;
  const toplamYeni = yeniRandevu + yeniSiparis;

  const ilkBaslik = useRef<string | null>(null);
  useEffect(() => {
    if (ilkBaslik.current === null) ilkBaslik.current = document.title;
    document.title = (toplamYeni ? `(${toplamYeni}) ` : "") + ilkBaslik.current;
  }, [toplamYeni]);

  /* ----------------------------- giriş ------------------------------ */
  if (!hazir) {
    return (
      <div className="pnl pnl-ortala">
        <p className="pnl-soluk">Panel yükleniyor…</p>
      </div>
    );
  }

  const stil = { ["--v" as string]: kat.renk } as CSSProperties;

  if (!oturum || !site) {
    return (
      <div className="pnl pnl-ortala" style={stil}>
        <Giris
          demo={veri.demo}
          oturumVar={!!oturum}
          hata={hata}
          girdi={async (email, sifre) => {
            setHata("");
            await veri.girisYap(email, sifre);
            const o = await veri.oturum();
            setOturum(o);
            await siteyiAc();
          }}
          cikis={async () => {
            await veri.cikisYap();
            setOturum(null);
            setHata("");
          }}
        />
      </div>
    );
  }

  const cikis = async () => {
    await veri.cikisYap();
    setOturum(null);
    setSite(null);
  };

  /** Kaydetme işlemlerinde oturum düşerse giriş penceresini aç; hata mesajı bileşende görünür */
  const korunan =
    <A extends unknown[], R>(is: (...a: A) => Promise<R>) =>
    async (...a: A): Promise<R> => {
      try {
        return await is(...a);
      } catch (e) {
        if (hataTuru(e) === "oturum") {
          setOturumDustu(true);
          throw new VeriHatasi("Oturum süresi doldu. Açılan pencereden tekrar giriş yapın, sonra yeniden kaydedin.", "oturum_yok", 401);
        }
        throw e;
      }
    };

  const yukle: GorselYukleyici = korunan(async (dosya: File) => {
    const k = veri.demo ? await gorselKucult(dosya, 1000, 250_000) : await gorselKucult(dosya);
    return veri.gorselYukle(site.id, k.blob, k.uzanti);
  });

  /** Bilgiler dışındaki sekmeler (tanıtım, personel) içeriğin bir parçasını kaydeder */
  const icerikParcaKaydet = korunan(async (parca: Partial<Icerik>) => {
    const yeni = { ...icerik, ...parca };
    await veri.icerikKaydet(site.id, { ...yeni, __tohum: true });
    setIcerik(yeni);
    bildir("Kaydedildi. Site birkaç saniye içinde güncellenir.");
  });
  const personel = PERSONEL_KATEGORI.includes(SITE.kategori) ? icerik.personel || [] : [];

  const bugunIso = isoTarih(istanbulSimdi());
  const disarida = kat.randevu ? saatDisiRandevular(randevular, saatler, ayar.kapaliTarihler, bugunIso) : [];

  return (
    <div className="pnl" style={stil}>
      <header className="pnl-ust">
        <div className="pnl-marka">
          <b>{icerik.ad}</b>
          <span>{kat.ad} · yönetim paneli</span>
        </div>
        <div className="pnl-ust-sag">
          <a className="pnl-baglanti" href={yol("/")} target="_blank" rel="noopener">
            Siteyi aç
          </a>
          <button type="button" className="pnl-baglanti" onClick={cikis}>
            Çıkış
          </button>
        </div>
      </header>

      {cevrimdisi && (
        <div className="pnl-serit pnl-serit-cevrimdisi" role="status">
          İnternet bağlantısı yok. Değişiklikler kaydedilemez; bağlantı gelince liste kendiliğinden yenilenir.
        </div>
      )}
      {!veri.demo && semaSurumu !== null && semaSurumu < BEKLENEN_SEMA && (
        <div className="pnl-serit pnl-serit-sema" role="alert">
          <span>
            <b>Veritabanı güncel değil.</b> Supabase &gt; SQL Editor&apos;da <code>supabase/schema.sql</code> dosyasının tamamını bir
            kez çalıştırın (verileriniz silinmez). O zamana kadar saat kapatma, müşteri iptal kodu, fotoğraf yükleme,
            personel seçimi, günlük sipariş kapasitesi ve ilan talepleri çalışmayabilir; site randevu almaya devam eder.
          </span>
        </div>
      )}

      {veri.demo && (
        <div className="pnl-demo">
          <span>
            <b>Demo modu.</b> Supabase anahtarı girilmediği için veriler sadece bu tarayıcıda tutuluyor. Siteden gelen
            talepler de buraya bu tarayıcıda düşer.
          </span>
          <button
            type="button"
            className="pnl-baglanti"
            onClick={() => {
              if (confirm("Demo verileri silinip örnek verilerle baştan başlansın mı?")) {
                import("../lib/veri-demo").then((m) => {
                  m.demoSifirla();
                  location.reload();
                });
              }
            }}
          >
            Demo verilerini sıfırla
          </button>
        </div>
      )}

      <nav className="pnl-sekmeler" aria-label="Panel bölümleri">
        {sekmeler.map((s) => {
          const rozet = s.id === "randevular" ? yeniRandevu : s.id === "siparisler" ? yeniSiparis : 0;
          return (
            <button
              key={s.id}
              type="button"
              className="pnl-sekme"
              aria-current={sekme === s.id ? "page" : undefined}
              onClick={() => setSekme(s.id)}
            >
              {s.ad}
              {rozet > 0 && (
                <span className="pnl-rozet" aria-label={`${rozet} yeni`}>
                  {rozet}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <main className="pnl-ic">
        {sekme === "randevular" && kat.randevu && (
          <Randevular
            liste={randevular}
            hizmetListesi={kat.randevu.hizmetListesi ? ogeler[kat.randevu.hizmetListesi] || [] : []}
            icerik={icerik}
            tanim={kat.randevu}
            sonYenileme={sonYenileme}
            yenile={() => kayitlariGetir(site)}
            disarida={disarida}
            personel={personel}
            guncelle={korunan(async (id, alanlar) => {
              await veri.randevuGuncelle(id, alanlar);
              setRandevular((l) => l.map((r) => (r.id === id ? { ...r, ...alanlar } : r)));
            })}
            gorulduYap={async (idler) => {
              await veri.gorulduYap(site.id, "appointments", idler);
              setRandevular((l) => l.map((r) => (idler.includes(r.id) ? { ...r, goruldu: true } : r)));
            }}
          />
        )}
        {sekme === "takvim" && kat.randevu && (
          <Takvim
            liste={randevular}
            saatler={saatler}
            ayar={ayar}
            tanim={kat.randevu}
            icerik={icerik}
            kapat={korunan(async (g) => {
              const r = await veri.saatKapat(site.id, g);
              await kayitlariGetir(site);
              return r;
            })}
            ac={korunan(async (g) => {
              const r = await veri.saatAc(site.id, g);
              await kayitlariGetir(site);
              return r;
            })}
            personel={personel}
          />
        )}
        {sekme === "siparisler" && (
          <Siparisler
            kategori={SITE.kategori}
            liste={siparisler}
            icerik={icerik}
            sonYenileme={sonYenileme}
            yenile={() => kayitlariGetir(site)}
            guncelle={korunan(async (id, alanlar) => {
              await veri.siparisGuncelle(id, alanlar);
              setSiparisler((l) => l.map((s) => (s.id === id ? { ...s, ...alanlar } : s)));
            })}
            gorulduYap={async (idler) => {
              await veri.gorulduYap(site.id, "orders", idler);
              setSiparisler((l) => l.map((s) => (idler.includes(s.id) ? { ...s, goruldu: true } : s)));
            }}
          />
        )}
        {sekme === "ozet" && (
          <Ozet randevular={randevular} siparisler={siparisler} tanim={kat.randevu} siparisVar={kat.siparis} />
        )}
        {sekme === "tanitim" && <Tanitim icerik={icerik} kaydet={icerikParcaKaydet} />}
        {sekme === "personel" && kat.randevu && (
          <PersonelDuzen
            personel={personel}
            hizmetler={kat.randevu.hizmetListesi ? ogeler[kat.randevu.hizmetListesi] || [] : []}
            isletmeSaatleri={saatler}
            tanim={kat.randevu}
            kaydet={korunan(async (p) => {
              // randevular kaynak_no = personel.no ile tutulur: kapasite en büyük numarayı kapsamalı
              const enBuyuk = p.reduce((m, x) => Math.max(m, x.no), 0);
              if (enBuyuk > ayar.kapasite) {
                const yeniAyar = { ...ayar, kapasite: enBuyuk };
                await veri.randevuAyarKaydet(site.id, yeniAyar);
                setAyar(yeniAyar);
              }
              await icerikParcaKaydet({ personel: p });
            })}
          />
        )}
        {sekme === "bilgiler" && (
          <IcerikDuzen
            icerik={icerik}
            kategori={SITE.kategori}
            yukle={yukle}
            kaydet={korunan(async (yeni) => {
              await veri.icerikKaydet(site.id, { ...yeni, __tohum: true });
              setIcerik(yeni);
              bildir("Bilgiler kaydedildi. Site birkaç saniye içinde güncellenir.");
            })}
          />
        )}
        {kat.listeler.map(
          (l) =>
            sekme === `liste-${l.tur}` && (
              <ListeDuzen
                key={l.tur}
                tanim={l}
                ogeler={ogeler[l.tur] || []}
                yukle={yukle}
                kaydet={korunan(async (yeni) => {
                  const kayitli = await veri.ogeleriKaydet(site.id, l.tur, yeni);
                  setOgeler((o) => ({ ...o, [l.tur]: kayitli }));
                  bildir(`${l.baslik} kaydedildi.`);
                  return kayitli;
                })}
              />
            ),
        )}
        {sekme === "saatler" && (
          <SaatDuzen
            saatler={saatler}
            randevular={randevular}
            kapaliTarihler={ayar.kapaliTarihler}
            icerik={icerik}
            tanim={kat.randevu}
            kaydet={korunan(async (yeni) => {
              await veri.saatleriKaydet(site.id, yeni);
              setSaatler(yeni);
              bildir("Çalışma saatleri kaydedildi.");
            })}
          />
        )}
        {sekme === "ayarlar" && kat.randevu && (
          <RandevuAyarDuzen
            ayar={ayar}
            tanim={kat.randevu}
            randevular={randevular}
            icerik={icerik}
            kaydet={korunan(async (yeni) => {
              // personel numaraları kapasitenin içinde kalmalı (takvimde saat kapatma bu sınırla çalışır)
              const enBuyuk = personel.reduce((m, x) => Math.max(m, x.no), 0);
              if (enBuyuk > yeni.kapasite) yeni = { ...yeni, kapasite: enBuyuk };
              await veri.randevuAyarKaydet(site.id, yeni);
              setAyar(yeni);
              bildir(enBuyuk && enBuyuk === yeni.kapasite && personel.length ? "Ayarlar kaydedildi (kapasite personel sayısına göre ayarlandı)." : "Ayarlar kaydedildi.");
            })}
          />
        )}
      </main>

      {bildirim && (
        <div className="pnl-bildirim" role="status">
          {bildirim}
        </div>
      )}

      {oturumDustu && (
        <div className="pnl-perde" role="dialog" aria-modal="true" aria-label="Tekrar giriş">
          <Giris
            demo={veri.demo}
            oturumVar={false}
            hata="Oturum süresi doldu. Kaydedilmemiş değişiklikleriniz duruyor: tekrar giriş yapın, sonra kaydedin."
            girdi={async (email, sifre) => {
              await veri.girisYap(email, sifre);
              const s2 = await veri.sahipSitesi();
              if (!s2 || s2.id !== site.id) {
                await veri.cikisYap();
                throw new VeriHatasi(`Bu hesap "${SITE.slug}" sitesine bağlı değil.`);
              }
              setOturum(await veri.oturum());
              setOturumDustu(false);
              kayitlariGetir(site);
            }}
            cikis={async () => {
              await veri.cikisYap();
              setOturumDustu(false);
              setOturum(null);
              setSite(null);
            }}
          />
        </div>
      )}
    </div>
  );
}

/* ------------------------------ giriş ekranı ------------------------------ */

function Giris({
  demo,
  oturumVar,
  hata,
  girdi,
  cikis,
}: {
  demo: boolean;
  oturumVar: boolean;
  hata: string;
  girdi: (email: string, sifre: string) => Promise<void>;
  cikis: () => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [bekle, setBekle] = useState(false);
  const [yerelHata, setYerelHata] = useState("");

  const gonder = async (e?: FormEvent) => {
    e?.preventDefault();
    setYerelHata("");
    setBekle(true);
    try {
      await girdi(email.trim(), sifre);
    } catch (err) {
      setYerelHata(hataMesaji(err, { panel: true }));
    } finally {
      setBekle(false);
    }
  };

  const mesaj = yerelHata || hata;

  return (
    <div className="pnl-giris">
      <p className="pnl-giris-ust">{SITE.icerik.ad}</p>
      <h1>Yönetim paneli</h1>
      {demo ? (
        <>
          <p className="pnl-soluk">
            Bu kurulum demo modunda: Supabase anahtarı yok, veriler bu tarayıcıda tutulur. Şifre gerekmez.
          </p>
          <button type="button" className="pnl-btn pnl-btn-ana pnl-genis" onClick={() => gonder()} disabled={bekle}>
            {bekle ? "Açılıyor…" : "Demo olarak gir"}
          </button>
        </>
      ) : oturumVar ? (
        <>
          {mesaj && (
            <p className="pnl-hata" role="alert">
              {mesaj}
            </p>
          )}
          <button type="button" className="pnl-btn pnl-btn-ana pnl-genis" onClick={() => location.reload()}>
            Tekrar dene
          </button>
          <button type="button" className="pnl-btn pnl-genis" onClick={cikis}>
            Başka hesapla gir
          </button>
        </>
      ) : (
        <form onSubmit={gonder} className="pnl-form">
          <label>
            E-posta
            <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Şifre
            <input
              type="password"
              autoComplete="current-password"
              required
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
            />
          </label>
          {mesaj && (
            <p className="pnl-hata" role="alert">
              {mesaj}
            </p>
          )}
          <button type="submit" className="pnl-btn pnl-btn-ana pnl-genis" disabled={bekle}>
            {bekle ? "Giriş yapılıyor…" : "Giriş yap"}
          </button>
          <p className="pnl-soluk pnl-kucuk">Şifrenizi unuttuysanız sitenizi kuran kişiye yazın; yeni şifre tanımlasın.</p>
        </form>
      )}
      <a className="pnl-baglanti pnl-kucuk" href={yol("/")}>
        Siteye dön
      </a>
    </div>
  );
}
