"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { KATEGORILER, PERSONEL_KATEGORI } from "../kategoriler";
import type { DoluAralik, Oge } from "../tipler";
import { isoTarih, kisaTarih, sureYazi, tarihOku, telefonDuzenle, telefonGecerli, uzunTarih, waHref } from "../lib/bicim";
import { fiyatGosterimiOku, fiyatYazi, listeYazi, toplamFiyat, toplamYazi } from "../lib/fiyat";
import { hataMesaji, hataTuru, uuidMi } from "../lib/donustur";
import { dk } from "../lib/saat";
import { gunSlotlari, randevuGunleri, uygunPersonel, type KaynakTanim } from "../lib/randevu";
import { farkliSaatDilimi } from "../lib/zaman";
import { AYDINLATMA_SURUMU } from "../lib/kvkk";
import { veri } from "../lib/veri";
import { SITE } from "../site";
import { gecis } from "../lib/gecis";
import { Ikon } from "./Ikon";
import { useSite } from "./SiteBaglam";
import { AydinlatmaNotu, Tuzak, WaLink, randevuIptalLinki } from "./ortak";

/* =====================================================================
   Online randevu / rezervasyon formu. Ana sayfada ve /randevu sayfasında
   aynı bileşen kullanılır; renkleri temanın --rz-* değişkenlerinden alır.
   ===================================================================== */

interface Ozellik {
  /** Gönder butonunun tema sınıfı, ör. "btn btn-dolu" */
  butonSinifi: string;
  /** URL'den gelen seçili hizmet */
  baslangicOge?: string | null;
}

interface Sonuc {
  tarih: string;
  saat: string;
  hizmetler: string[];
  sureDk: number;
  ad: string;
  kisi: number | null;
  /** müşterinin sorgulama / iptal kodu */
  kod: string | null;
  /** personel bazlı randevuda atanan kişinin adı */
  personel?: string;
}

interface Alternatif {
  iso: string;
  saat: string;
}

/** "ABCD2345" → "ABCD-2345" (okunması kolay) */
export const kodYazi = (k: string) => (k.length === 8 ? `${k.slice(0, 4)}-${k.slice(4)}` : k);

import { OnayIsareti } from "./OnayIsareti";
export { OnayIsareti };

const ogeEtiketi = (o: Oge) => (o.no ? `${o.no} · ${o.ad}` : o.ad);

/** Bir randevuda en fazla kaç hizmet (sunucuda da aynı sınır) */
const MAKS_HIZMET = 6;
const MAKS_SURE_DK = 720;

export function RandevuFormu({ butonSinifi, baslangicOge }: Ozellik) {
  const { S, kategori, ogeler, saatler, randevu: ayar, simdi, bulunamadi, baglantiHatasi, yenidenDene } = useSite();
  const tanim = KATEGORILER[kategori].randevu;
  const liste = useMemo(() => (tanim?.hizmetListesi ? ogeler[tanim.hizmetListesi] || [] : []), [tanim, ogeler]);
  // çoklu seçim: config'teki randevu.cokluHizmet, yoksa kategori varsayılanı
  const coklu = !!tanim && (SITE.randevu.cokluHizmet ?? tanim.cokluHizmet);
  const tekil = KATEGORILER[kategori].listeler.find((l) => l.tur === tanim?.hizmetListesi)?.tekil || "hizmet";
  const fiyatModu = fiyatGosterimiOku(S.fiyatGosterimi);

  const [secili, setSecili] = useState<string[]>(baslangicOge ? [baslangicOge] : []);
  const [kisi, setKisi] = useState(2);
  const [tarih, setTarih] = useState("");
  const [saat, setSaat] = useState("");
  const [ad, setAd] = useState("");
  const [tel, setTel] = useState("");
  const [not, setNot] = useState("");
  const [ek, setEk] = useState<Record<string, string>>({});
  const [dolu, setDolu] = useState<DoluAralik[]>([]);
  const [doluYukleniyor, setDoluYukleniyor] = useState(false);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState("");
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const [hataTip, setHataTip] = useState<ReturnType<typeof hataTuru> | null>(null);
  const [alternatifler, setAlternatifler] = useState<Alternatif[]>([]);
  const [tuzak, setTuzak] = useState("");
  const [personelNo, setPersonelNo] = useState<number | null>(null);
  // çift tıklama / yavaş bağlantıda ikinci gönderimi engeller (state güncellenmeden önce de)
  const gonderimSurer = useRef(false);
  const [saatDilimiNotu, setSaatDilimiNotu] = useState(false);
  useEffect(() => setSaatDilimiNotu(farkliSaatDilimi()), []);

  // Liste veritabanından yenilenince artık olmayan seçimleri bırak
  useEffect(() => {
    setSecili((s) => {
      const k = s.filter((id) => liste.some((o) => o.id === id));
      return k.length === s.length ? s : k;
    });
  }, [liste]);

  // Hizmet zorunluysa ilkini seç
  useEffect(() => {
    if (tanim?.hizmetZorunlu && secili.length === 0 && liste[0]?.id) setSecili([liste[0].id]);
  }, [tanim, liste, secili]);

  // Sayfadaki "randevu al" linkleri hizmeti seçer (çoklu seçimde listeye ekler)
  useEffect(() => {
    const dinle = (e: Event) => {
      const id = (e as CustomEvent<string | undefined>).detail;
      if (!id) return;
      setSecili((s) => (!coklu ? [id] : s.includes(id) || s.length >= MAKS_HIZMET ? s : [...s, id]));
    };
    window.addEventListener("rz-sec", dinle);
    return () => window.removeEventListener("rz-sec", dinle);
  }, [coklu]);

  const degistir = (id: string, sec: boolean) =>
    setSecili((s) => {
      if (!coklu) return sec ? [id] : s;
      if (sec) return s.includes(id) || s.length >= MAKS_HIZMET ? s : [...s, id];
      const y = s.filter((x) => x !== id);
      return tanim?.hizmetZorunlu && y.length === 0 ? s : y;
    });

  // liste sırasıyla seçilenler
  const secilenler = useMemo(() => liste.filter((o) => o.id && secili.includes(o.id)), [liste, secili]);
  // Sunucu, veritabanında olmayan hizmetin süresini bilemez (varsayılanı kullanır); aynı hesabı yapalım
  const kalemSure = (o: Oge) =>
    veri.demo || (o.id && uuidMi(o.id)) ? o.sure || ayar.varsayilanSureDk : ayar.varsayilanSureDk;
  const sureDk = secilenler.length ? secilenler.reduce((t, o) => t + kalemSure(o), 0) : ayar.varsayilanSureDk;
  const toplam = kategori !== "emlak" && fiyatModu !== "gizle" ? toplamFiyat(secilenler, fiyatModu) : null;

  // Personel bazlı randevu: seçilen hizmetleri yapan kişiler; "fark etmez"de hepsi aday
  const personel = useMemo(
    () => (PERSONEL_KATEGORI.includes(kategori) ? (S.personel || []).filter((p) => p.ad && p.no >= 1) : []),
    [kategori, S.personel],
  );
  const uygunlar = useMemo(() => uygunPersonel(personel, secilenler.map((o) => o.ad)), [personel, secilenler]);
  const kaynaklar = useMemo<KaynakTanim[] | undefined>(() => {
    if (!personel.length) return undefined;
    const l = personelNo ? uygunlar.filter((p) => p.no === personelNo) : uygunlar;
    return l.map((p) => ({ no: p.no, saatler: p.saatler?.length ? p.saatler : undefined }));
  }, [personel, uygunlar, personelNo]);
  // seçili kişi yeni hizmeti yapmıyorsa "fark etmez"e dön
  useEffect(() => {
    if (personelNo && !uygunlar.some((p) => p.no === personelNo)) setPersonelNo(null);
  }, [uygunlar, personelNo]);

  const gunler = useMemo(() => (simdi ? randevuGunleri(saatler, ayar, simdi) : []), [saatler, ayar, simdi]);

  // ilk açık günü seç
  useEffect(() => {
    if (!tarih && gunler.length && simdi) {
      // bugün "en az ... önceden" kuralı yüzünden saat kalmadıysa sonraki açık güne geç
      const ilk = gunler.find((g) => g.acik && gunSlotlari(saatler, ayar, g.iso, sureDk, [], simdi, kaynaklar).some((x) => x.bos));
      if (ilk) setTarih(ilk.iso);
    }
  }, [gunler, tarih, simdi, saatler, ayar, sureDk, kaynaklar]);

  const doluGetir = useCallback(async (iso: string) => {
    setDoluYukleniyor(true);
    try {
      setDolu(await veri.doluAraliklar(iso, iso));
    } catch (e) {
      console.warn(e);
      setDolu([]);
    } finally {
      setDoluYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    if (tarih) doluGetir(tarih);
  }, [tarih, doluGetir]);

  const slotlar = useMemo(
    () => (tarih && simdi ? gunSlotlari(saatler, ayar, tarih, sureDk, dolu, simdi, kaynaklar) : []),
    [tarih, simdi, saatler, ayar, sureDk, dolu, kaynaklar],
  );

  // seçili saat artık uygun değilse temizle
  useEffect(() => {
    if (saat && !slotlar.some((s) => s.saat === saat && s.bos)) setSaat("");
  }, [slotlar, saat]);

  if (!tanim) return null;

  if (!ayar.acik || bulunamadi || baglantiHatasi) {
    return (
      <div className="rz rz-kapali" role={baglantiHatasi ? "status" : undefined}>
        <p>
          {baglantiHatasi
            ? `Online ${tanim.kayitAdi} sistemine şu an ulaşılamıyor. Size uygun günü ve saati WhatsApp'tan yazın ya da arayın, hemen ayarlayalım.`
            : `Şu an siteden ${tanim.kayitAdi} talebi almıyoruz. Size uygun saati WhatsApp'tan yazın ya da arayın, hemen ayarlayalım.`}
        </p>
        <WaLink className={butonSinifi} mesaj={`Merhaba, ${tanim.kayitAdi} almak istiyorum.`}>
          <Ikon ad="whatsapp" />
          WhatsApp&apos;tan yaz
        </WaLink>
        {baglantiHatasi && (
          <button type="button" className="rz-baglanti" onClick={yenidenDene}>
            Tekrar dene
          </button>
        )}
      </div>
    );
  }

  if (sonuc) {
    const hizmet = listeYazi(sonuc.hizmetler);
    const kisiMetin = sonuc.kisi ? ` ${sonuc.kisi} kişilik` : "";
    const mesaj =
      `Merhaba, siteden ${uzunTarih(sonuc.tarih)} saat ${sonuc.saat} için${kisiMetin} ${tanim.kayitAdi} talebi gönderdim${hizmet ? ` (${hizmet})` : ""}${sonuc.personel ? `, ${sonuc.personel} ile` : ""}. Adım: ${sonuc.ad}.` +
      (sonuc.kod ? ` ${tanim.kayitAdi.charAt(0).toLocaleUpperCase("tr-TR") + tanim.kayitAdi.slice(1)} kodum: ${kodYazi(sonuc.kod)}. İptal etmem gerekirse: ${randevuIptalLinki(sonuc.kod)}` : "");
    return (
      <div className="rz rz-tamam" role="status" aria-live="polite" data-vt="rz">
        <OnayIsareti />
        <h3>Talebiniz alındı</h3>
        <p className="rz-ozet">
          <b>{uzunTarih(sonuc.tarih)}</b>, saat <b>{sonuc.saat}</b>
          {hizmet ? <> · {hizmet}</> : null}
          {sonuc.hizmetler.length > 1 ? <> · toplam {sureYazi(sonuc.sureDk)}</> : null}
          {sonuc.kisi ? <> · {sonuc.kisi} kişi</> : null}
          {sonuc.personel ? <> · {sonuc.personel}</> : null}
        </p>
        <p>
          {S.ad} talebinizi onaylayınca size telefon ya da WhatsApp&apos;tan dönecek. Saat kesinleşene kadar başka bir
          müşteriye verilmez.
        </p>
        {sonuc.kod ? (
          <p className="rz-kod">
            {tanim.kayitAdi.charAt(0).toLocaleUpperCase("tr-TR") + tanim.kayitAdi.slice(1)} kodunuz: <b>{kodYazi(sonuc.kod)}</b>
            <small>
              Gelemeyecekseniz bu kod ve telefonunuzun son 4 hanesiyle{" "}
              <a href={randevuIptalLinki(sonuc.kod)}>buradan iptal edebilirsiniz</a> ya da bize yazın. Kodu kaybetmemek için
              &quot;WhatsApp&apos;tan haber ver&quot;e basın; mesajda kod da yazar.
            </small>
          </p>
        ) : (
          <p className="rz-kod">
            <small>Gelemeyecekseniz lütfen WhatsApp&apos;tan ya da telefonla haber verin; saat başkasına açılsın.</small>
          </p>
        )}
        <div className="rz-tamam-butonlar">
          <a className={butonSinifi} href={waHref(S, mesaj)} target="_blank" rel="noopener">
            <Ikon ad="whatsapp" />
            WhatsApp&apos;tan haber ver
          </a>
          <button
            type="button"
            className="rz-baglanti"
            onClick={() => {
              gecis(() => {
                setSonuc(null);
                setSaat("");
                setNot("");
                setAlternatifler([]);
              });
              if (tarih) doluGetir(tarih);
            }}
          >
            Yeni talep oluştur
          </button>
        </div>
      </div>
    );
  }

  /** Seçilen saat dolunca: aynı gün en yakın, sonra sonraki günlerden toplam 3 boş saat */
  const alternatifBul = async (iso: string, istenen: string): Promise<Alternatif[]> => {
    if (!simdi) return [];
    const son = isoTarih(new Date(tarihOku(iso).getFullYear(), tarihOku(iso).getMonth(), tarihOku(iso).getDate() + 7, 12));
    let tumDolu: DoluAralik[];
    try {
      tumDolu = await veri.doluAraliklar(iso, son);
    } catch {
      return [];
    }
    const out: Alternatif[] = [];
    for (const g of gunler) {
      if (!g.acik || g.iso < iso || g.iso > son) continue;
      // az önce dolan saat, liste henüz güncellenmemiş olsa da önerilmez
      const bos = gunSlotlari(saatler, ayar, g.iso, sureDk, tumDolu, simdi, kaynaklar).filter((x) => x.bos && !(g.iso === iso && x.saat === istenen));
      const sirali = g.iso === iso ? [...bos].sort((a, b) => Math.abs(dk(a.saat) - dk(istenen)) - Math.abs(dk(b.saat) - dk(istenen))) : bos;
      for (const x of sirali) {
        if (out.length >= 3) break;
        out.push({ iso: g.iso, saat: x.saat });
      }
      if (out.length >= 3) break;
    }
    // aynı günün önerileri saat sırasıyla görünsün
    return out.sort((a, b) => (a.iso + a.saat).localeCompare(b.iso + b.saat));
  };

  const gonder = async (e: FormEvent) => {
    e.preventDefault();
    if (gonderimSurer.current) return;
    setHata("");
    setHataTip(null);
    setAlternatifler([]);
    if (tanim.hizmetZorunlu && secilenler.length === 0) return setHata(`${tanim.hizmetEtiket} seçin.`);
    if (sureDk > MAKS_SURE_DK) return setHata(hataMesaji("sure_cok"));
    if (!tarih) return setHata("Bir gün seçin.");
    if (!saat) return setHata("Listeden boş bir saat seçin.");
    if (personel.length && !uygunlar.length) return setHata(`Seçtiğiniz ${tekil} için uygun kişi yok.`);
    if (ad.trim().length < 2) return setHata("Adınızı yazın.");
    if (!telefonGecerli(tel)) return setHata("Telefon numaranızı 05xx xxx xx xx biçiminde yazın.");
    for (const a of tanim.ekAlanlar) if (a.zorunlu && !ek[a.ad]?.trim()) return setHata(`${a.etiket} alanını doldurun.`);

    const yeni = (r: { hizmetler: string[]; sureDk: number; kod: string | null }): Sonuc => ({
      tarih,
      saat,
      hizmetler: r.hizmetler,
      sureDk: r.sureDk,
      ad: ad.trim(),
      kisi: tanim.kisiSor ? kisi : null,
      kod: r.kod,
    });

    // Görünmez tuzak alanı doluysa gönderen bir bottur: hiçbir şey kaydetmeden "alındı" göster
    if (tuzak) {
      gecis(() => setSonuc(yeni({ hizmetler: secilenler.map(ogeEtiketi), sureDk, kod: null })));
      return;
    }

    gonderimSurer.current = true;
    setGonderiliyor(true);
    try {
      const ekTemiz: Record<string, string> = {};
      for (const a of tanim.ekAlanlar) if (ek[a.ad]?.trim()) ekTemiz[a.etiket] = ek[a.ad].trim().slice(0, 120);
      // hangi aydınlatma metni gösterilerek alındı (KVKK ispat kaydı; panelde görünmez)
      ekTemiz._aydinlatma = AYDINLATMA_SURUMU;
      const r = await veri.randevuOlustur({
        hizmetler: secilenler.map((o) => ({ id: o.id && (veri.demo || uuidMi(o.id)) ? o.id : null, ad: ogeEtiketi(o) })),
        tarih,
        saat,
        sureDk,
        kisiSayisi: tanim.kisiSor ? kisi : null,
        ad: ad.trim(),
        telefon: telefonDuzenle(tel),
        not: not.trim(),
        ek: ekTemiz,
        ...(personel.length ? { personelNo } : {}),
      });
      const atanan = personel.find((p) => p.no === (r.kaynakNo ?? personelNo));
      const sonucu = {
        ...yeni({
          hizmetler: r.hizmetler.length ? r.hizmetler.map((h) => h.ad) : secilenler.map(ogeEtiketi),
          sureDk: r.sureDk,
          kod: r.kod,
        }),
        personel: atanan?.ad,
      };
      gecis(() => setSonuc(sonucu));
    } catch (err) {
      const tur = hataTuru(err);
      setHataTip(tur);
      if (/\bdolu\b/.test(String((err as Error)?.message))) {
        const istenen = saat;
        setSaat("");
        doluGetir(tarih);
        const al = await alternatifBul(tarih, istenen);
        setAlternatifler(al);
        setHata(
          `${istenen} az önce başka bir müşteriye verildi.` + (al.length ? " En yakın boş saatler:" : " Başka bir gün seçin."),
        );
      } else setHata(hataMesaji(err));
    } finally {
      gonderimSurer.current = false;
      setGonderiliyor(false);
    }
  };

  /** Sistem / bağlantı hatasında: seçimleri hazır mesajla WhatsApp'a aktar */
  const yedekMesaj = () => {
    const h = listeYazi(secilenler.map(ogeEtiketi));
    return (
      `Merhaba, siteden ${tanim.kayitAdi} almak istedim ama form gönderilemedi.` +
      (tarih && saat ? ` ${uzunTarih(tarih)} saat ${saat}` : tarih ? ` ${uzunTarih(tarih)}` : "") +
      (h ? ` · ${h}` : "") +
      (tanim.kisiSor ? ` · ${kisi} kişi` : "") +
      (ad.trim() ? `. Adım: ${ad.trim()}` : "") +
      "."
    );
  };

  const bosSaatYok = tarih && !doluYukleniyor && simdi && !slotlar.some((s) => s.bos);

  return (
    <form className="form rz" onSubmit={gonder} noValidate data-vt="rz" aria-busy={gonderiliyor || undefined}>
      {ayar.not && <p className="rz-not">{ayar.not}</p>}
      <Tuzak deger={tuzak} degistir={setTuzak} />

      {tanim.hizmetListesi && liste.length > 0 && (
        <fieldset className="rz-alan">
          <legend>
            {tanim.hizmetEtiket}
            {coklu && <span className="rz-legend-ek">Birden fazla seçebilirsiniz</span>}
          </legend>
          <div className={"rz-cipler" + (coklu ? " rz-cipler-coklu" : "")}>
            {!tanim.hizmetZorunlu && (
              <label className="rz-cip">
                <input
                  type={coklu ? "checkbox" : "radio"}
                  name="rz-hizmet"
                  value=""
                  checked={secili.length === 0}
                  onChange={() => setSecili([])}
                />
                <span>{kategori === "dis" ? "Muayene / bilmiyorum" : "Fark etmez / danışmak istiyorum"}</span>
              </label>
            )}
            {liste.map((o) => {
              const sec = !!o.id && secili.includes(o.id);
              const fiyatY = kategori !== "emlak" ? fiyatYazi(o, fiyatModu) : "";
              const alt = [sureYazi(o.sure), fiyatY].filter(Boolean).join(" · ");
              return (
                <label className={"rz-cip" + (coklu ? " rz-cip-coklu" : "")} key={o.id}>
                  <input
                    type={coklu ? "checkbox" : "radio"}
                    name="rz-hizmet"
                    value={o.id}
                    checked={sec}
                    disabled={coklu && !sec && secili.length >= MAKS_HIZMET}
                    onChange={(e) => degistir(o.id!, e.target.checked)}
                  />
                  <span>
                    {ogeEtiketi(o)}
                    {alt && <small>{alt}</small>}
                  </span>
                </label>
              );
            })}
          </div>
          {coklu && (
            <p className="rz-toplam" aria-live="polite">
              {secilenler.length > 0 && (
                <>
                  <b>
                    {secilenler.length} {tekil}
                  </b>
                  <span>{sureYazi(sureDk)}</span>
                  {toplam && <span>{toplamYazi(toplam)}</span>}
                </>
              )}
            </p>
          )}
          {coklu && secili.length >= MAKS_HIZMET && (
            <p className="rz-bilgi">Tek randevuda en fazla {MAKS_HIZMET} {tekil} seçilebilir.</p>
          )}
        </fieldset>
      )}

      {personel.length > 0 && (
        <fieldset className="rz-alan">
          <legend>
            Kiminle?
            {secilenler.length > 0 && uygunlar.length < personel.length && (
              <span className="rz-legend-ek">Seçtiğiniz {tekil} için uygun olanlar</span>
            )}
          </legend>
          {uygunlar.length === 0 ? (
            <p className="rz-bilgi">Seçtiğiniz {tekil} birlikte tek kişide yapılamıyor. Ayrı randevu alın ya da bize yazın.</p>
          ) : (
            <div className="rz-cipler">
              <label className="rz-cip">
                <input type="radio" name="rz-personel" value="" checked={personelNo === null} onChange={() => setPersonelNo(null)} />
                <span>
                  Fark etmez
                  <small>İlk boş kişi</small>
                </span>
              </label>
              {uygunlar.map((p) => (
                <label className="rz-cip" key={p.no}>
                  <input type="radio" name="rz-personel" value={p.no} checked={personelNo === p.no} onChange={() => setPersonelNo(p.no)} />
                  <span>
                    {p.ad}
                    {p.unvan && <small>{p.unvan}</small>}
                  </span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
      )}

      {tanim.kisiSor && (
        <div className="rz-alan">
          <label className="rz-etiket" htmlFor="rz-kisi">
            Kişi sayısı
          </label>
          <span className="rz-sayac">
            <button type="button" onClick={() => setKisi((k) => Math.max(1, k - 1))} aria-label="Bir kişi azalt">
              −
            </button>
            <input
              id="rz-kisi"
              type="number"
              inputMode="numeric"
              min={1}
              max={60}
              value={kisi}
              onChange={(e) => setKisi(Math.max(1, Math.min(60, Number(e.target.value) || 1)))}
            />
            <button type="button" onClick={() => setKisi((k) => Math.min(60, k + 1))} aria-label="Bir kişi ekle">
              +
            </button>
          </span>
        </div>
      )}

      <fieldset className="rz-alan">
        <legend>Gün</legend>
        {!simdi ? (
          <p className="rz-bilgi">Takvim yükleniyor…</p>
        ) : (
          <div className="rz-gunler">
            {gunler.map((g, i) => {
              const d = tarihOku(g.iso);
              return (
                <label className={"rz-gun" + (g.acik ? "" : " rz-gun-kapali")} key={g.iso}>
                  <input
                    type="radio"
                    name="rz-gun"
                    value={g.iso}
                    disabled={!g.acik}
                    checked={tarih === g.iso}
                    onChange={() => setTarih(g.iso)}
                  />
                  <span>
                    <small>{i === 0 ? "Bugün" : i === 1 ? "Yarın" : d.toLocaleDateString("tr-TR", { weekday: "short" })}</small>
                    <b>{d.getDate()}</b>
                    <small>{d.toLocaleDateString("tr-TR", { month: "short" })}</small>
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      <fieldset className="rz-alan">
        <legend>
          Saat {tarih && <span className="rz-legend-ek">{uzunTarih(tarih)}</span>}
        </legend>
        {saatDilimiNotu && <p className="rz-bilgi">Saatler Türkiye saatiyle (GMT+3) gösteriliyor.</p>}
        {doluYukleniyor && <p className="rz-bilgi">Boş saatler yükleniyor…</p>}
        {bosSaatYok && <p className="rz-bilgi">Bu gün için boş saat kalmadı. Başka bir gün seçin.</p>}
        {!doluYukleniyor && slotlar.length > 0 && (
          <div className="rz-saatler" key={tarih}>
            {slotlar.map((s) => (
              <label className={"rz-saat" + (s.bos ? "" : " rz-saat-dolu")} key={s.saat}>
                <input
                  type="radio"
                  name="rz-saat"
                  value={s.saat}
                  disabled={!s.bos}
                  checked={saat === s.saat}
                  onChange={() => setSaat(s.saat)}
                />
                <span aria-label={s.bos ? s.saat : `${s.saat} dolu`}>{s.saat}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>

      {tanim.ekAlanlar.map((a) => (
        <label key={a.ad} className="rz-etiket-blok">
          <span>
            {a.etiket} {!a.zorunlu && <span className="opsiyonel">(isteğe bağlı)</span>}
          </span>
          {a.secenekler ? (
            <select value={ek[a.ad] || a.secenekler[0]} onChange={(e) => setEk({ ...ek, [a.ad]: e.target.value })}>
              {a.secenekler.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={ek[a.ad] || ""}
              placeholder={a.placeholder}
              maxLength={120}
              required={a.zorunlu}
              onChange={(e) => setEk({ ...ek, [a.ad]: e.target.value })}
            />
          )}
        </label>
      ))}

      <div className="rz-ikili">
        <label className="rz-etiket-blok">
          Adınız
          <input
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            placeholder="Ad Soyad"
            value={ad}
            onChange={(e) => setAd(e.target.value)}
          />
        </label>
        <label className="rz-etiket-blok">
          Telefon
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={20}
            placeholder="05xx xxx xx xx"
            value={tel}
            onChange={(e) => setTel(e.target.value)}
          />
        </label>
      </div>

      <label className="rz-etiket-blok">
        <span>
          Not <span className="opsiyonel">(isteğe bağlı)</span>
        </span>
        <textarea
          rows={2}
          maxLength={500}
          value={not}
          placeholder={kategori === "dis" ? "Sağlık bilgisi yazmayın; muayenede konuşuruz." : undefined}
          onChange={(e) => setNot(e.target.value)}
        />
      </label>

      {hata && (
        <div className="rz-hata" role="alert">
          <p>{hata}</p>
          {alternatifler.length > 0 && (
            <div className="rz-oneriler">
              {alternatifler.map((a) => (
                <button
                  key={a.iso + a.saat}
                  type="button"
                  className="rz-oneri"
                  onClick={() => {
                    setTarih(a.iso);
                    setSaat(a.saat);
                    setHata("");
                    setAlternatifler([]);
                  }}
                >
                  {a.iso === tarih ? "" : kisaTarih(a.iso) + " · "}
                  <b>{a.saat}</b>
                </button>
              ))}
            </div>
          )}
          {(hataTip === "sema" || hataTip === "baglanti" || hataTip === "diger") && (
            <a className={butonSinifi} href={waHref(S, yedekMesaj())} target="_blank" rel="noopener">
              <Ikon ad="whatsapp" />
              WhatsApp&apos;tan gönder
            </a>
          )}
        </div>
      )}

      <button className={butonSinifi} type="submit" disabled={gonderiliyor} aria-disabled={gonderiliyor || undefined}>
        <Ikon ad="calendar" />
        {gonderiliyor ? "Gönderiliyor…" : tanim.buton}
      </button>
      <AydinlatmaNotu amac="talep" />
    </form>
  );
}
