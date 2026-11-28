"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { RandevuTanim } from "../kategoriler";
import type { Icerik, Randevu, RandevuAyar, SaatKapatGirdi, Personel } from "../tipler";
import { gunlerdekiRandevular } from "../lib/etki";
import Etkilenenler from "./Etkilenenler";
import { isoTarih, kisaTarih, tarihOku, telefonDuzenle, telefonGecerli, uzunTarih } from "../lib/bicim";
import { hataMesaji } from "../lib/donustur";
import { gunAraligi } from "../lib/randevu";
import { dk, saatYaz } from "../lib/saat";
import { istanbulSimdi } from "../lib/zaman";

/* =====================================================================
   Panel takvimi: işletme sahibi saatleri "dolu" yapar / geri açar, aralık
   ya da bütün gün kapatır, telefonla gelen randevuyu elle ekler.
   Kapalı saatler sitede dolu görünür; sunucu bunlarla çakışan talebi reddeder.
   ===================================================================== */

type AcGirdi = Pick<SaatKapatGirdi, "tarih" | "bas" | "bit" | "kaynakNo">;
type Durum = "bos" | "kapali" | "randevu";

interface SlotBilgi {
  bas: number;
  bit: number;
  durum: Durum | "dolu";
  /** tümü modunda kaç kaynak boş */
  bosSayi: number;
  ad?: string;
  not?: string;
}

const saatYazi = (m: number) => (m >= 24 * 60 ? "24:00" : saatYaz(m));
const cakisir = (a1: number, a2: number, b1: number, b2: number) => a1 < b2 && b1 < a2;

export default function Takvim({
  liste,
  saatler,
  ayar,
  tanim,
  icerik,
  kapat,
  ac,
  personel = [],
}: {
  /** Personel bazlı randevu: kaynak numarası yerine personel adı görünür */
  personel?: Personel[];
  liste: Randevu[];
  saatler: string[];
  ayar: RandevuAyar;
  tanim: RandevuTanim;
  icerik: Icerik;
  kapat: (g: SaatKapatGirdi) => Promise<{ eklenen: number; atlanan: number }>;
  ac: (g: AcGirdi) => Promise<{ acilan: number }>;
}) {
  const bugun = useMemo(() => istanbulSimdi(), []);
  const gunler = useMemo(
    () =>
      Array.from({ length: Math.max(14, ayar.ileriGun) + 1 }, (_, i) =>
        isoTarih(new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate() + i, 12)),
      ),
    [bugun, ayar.ileriGun],
  );
  const [gun, setGun] = useState(gunler[0]);
  const kap = Math.max(1, ayar.kapasite);
  const [kaynak, setKaynak] = useState<number | null>(null);
  const kaynakNolari = useMemo(
    () => (personel.length ? personel.map((p) => p.no) : Array.from({ length: kap }, (_, i) => i + 1)),
    [personel, kap],
  );
  const kaynakAd = (k: number) => personel.find((p) => p.no === k)?.ad || `${k}. ${tanim.kaynakAdi}`;
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState("");
  const [bildirim, setBildirim] = useState<{ metin: string; geri?: () => Promise<unknown> } | null>(null);
  const zaman = useRef<number | undefined>(undefined);
  /** Bütün günü kapattıktan sonra o gün randevusu olan müşteriler (haber vermek için) */
  const [kapatilanGun, setKapatilanGun] = useState<string | null>(null);

  const aralik = gunAraligi(saatler, gun);
  const adim = Math.max(5, ayar.slotDk || 30);
  const tatil = ayar.kapaliTarihler.includes(gun);

  const bugunIso = gunler[0];
  const gununKayitlari = useMemo(() => liste.filter((r) => r.tarih === gun && r.durum !== "iptal"), [liste, gun]);

  const slotlar: SlotBilgi[] = useMemo(() => {
    if (!aralik) return [];
    const out: SlotBilgi[] = [];
    const kaynaklar = kaynak ? [kaynak] : kaynakNolari;
    for (let t = aralik[0]; t < aralik[1]; t += adim) {
      const s = Math.min(t + adim, aralik[1]);
      let bos = 0;
      let kapali = 0;
      let ad: string | undefined;
      let not: string | undefined;
      for (const k of kaynaklar) {
        const rr = gununKayitlari.filter((r) => (r.kaynak_no || 1) === k && cakisir(t, s, dk(r.saat), dk(r.saat) + r.sure_dk));
        if (!rr.length) bos++;
        else if (rr.every((r) => r.kaynak === "blok")) {
          kapali++;
          not ||= rr.find((r) => r.isletme_notu)?.isletme_notu || undefined;
        } else ad ||= rr.find((r) => r.kaynak !== "blok")?.musteri_ad;
      }
      const durum: SlotBilgi["durum"] =
        bos > 0 ? "bos" : kapali === kaynaklar.length ? "kapali" : kapali === 0 ? "randevu" : "dolu";
      out.push({ bas: t, bit: s, durum, bosSayi: bos, ad, not });
    }
    return out;
  }, [aralik, adim, kaynak, kaynakNolari, gununKayitlari]);

  const blokVar = gununKayitlari.some((r) => r.kaynak === "blok" && (!kaynak || (r.kaynak_no || 1) === kaynak));

  useEffect(() => () => window.clearTimeout(zaman.current), []);
  const goster = (metin: string, geri?: () => Promise<unknown>) => {
    window.clearTimeout(zaman.current);
    setBildirim({ metin, geri });
    zaman.current = window.setTimeout(() => setBildirim(null), 9000);
  };

  const calistir = async (is: () => Promise<void>) => {
    if (mesgul) return;
    setHata("");
    setMesgul(true);
    try {
      await is();
    } catch (e) {
      setHata(hataMesaji(e, { panel: true }));
    } finally {
      setMesgul(false);
    }
  };

  const kapatSonuc = (r: { eklenen: number; atlanan: number }, ne: string) =>
    r.eklenen === 0
      ? "Bu aralıkta kapatılacak boş saat yoktu."
      : `${ne} kapatıldı.` + (r.atlanan ? ` Aradaki ${r.atlanan} randevuya dokunulmadı.` : "");

  const slotaDokun = (s: SlotBilgi) => {
    const g: AcGirdi = { tarih: gun, bas: saatYazi(s.bas), bit: saatYazi(s.bit), kaynakNo: kaynak };
    if (s.durum === "bos")
      return calistir(async () => {
        const r = await kapat(g);
        goster(r.eklenen ? `${g.bas} dolu yapıldı.` : "Bu saat zaten dolu.", r.eklenen ? () => ac(g) : undefined);
      });
    if (s.durum === "kapali")
      return calistir(async () => {
        await ac(g);
        goster(`${g.bas} tekrar açıldı.`, () => kapat(g));
      });
    setHata("Bu saatte randevu var. Değiştirmek için Randevular sekmesinden iptal edin.");
  };

  const gunuKapat = () => {
    if (!aralik) return;
    const g: AcGirdi = { tarih: gun, bas: saatYazi(aralik[0]), bit: saatYazi(aralik[1]), kaynakNo: kaynak };
    const var_ = gunlerdekiRandevular(liste, [gun], bugunIso).filter((r) => !kaynak || (r.kaynak_no || 1) === kaynak);
    const uyari = var_.length
      ? `\n\nDİKKAT: Bu gün ${var_.length} müşteri randevusu var (${var_.map((r) => `${r.saat} ${r.musteri_ad}`).join(", ")}). Randevular iptal edilmez; kapattıktan sonra müşterilere haber vermeniz için liste gösterilecek.`
      : " Mevcut randevulara dokunulmaz.";
    if (!confirm(`${uzunTarih(gun)} ${kaynak ? `(${kaynakAd(kaynak)}) ` : ""}bütün gün kapatılsın mı?${uyari}`)) return;
    calistir(async () => {
      const r = await kapat({ ...g, not: "Bütün gün kapalı" });
      goster(kapatSonuc(r, "Gün"), () => ac(g));
      setKapatilanGun(var_.length ? gun : null);
    });
  };

  const gunuAc = () => {
    const g: AcGirdi = { tarih: gun, bas: "00:00", bit: "24:00", kaynakNo: kaynak };
    calistir(async () => {
      await ac(g);
      goster("Günün kapalı saatleri açıldı.");
    });
  };

  return (
    <section className="pnl-bolum pnl-takvim" aria-labelledby="pnl-t-bas">
      <div className="pnl-bolum-bas">
        <h2 id="pnl-t-bas">Takvim ve kapalı saatler</h2>
      </div>
      <p className="pnl-soluk pnl-kucuk">
        Boş bir saate dokunun: o saat sitede dolu görünür. Tekrar dokunursanız açılır. Telefonla gelen randevuları
        aşağıdan ekleyin.
      </p>

      <div className="pnl-t-gunler" role="group" aria-label="Gün seçin">
        {gunler.map((iso, i) => {
          const d = tarihOku(iso);
          const kapaliGun = !gunAraligi(saatler, iso) || ayar.kapaliTarihler.includes(iso);
          const blok = liste.some((r) => r.tarih === iso && r.kaynak === "blok" && r.durum !== "iptal");
          return (
            <button
              key={iso}
              type="button"
              className={"pnl-t-gun" + (kapaliGun ? " pnl-t-gun-kapali" : "") + (blok ? " pnl-t-gun-blok" : "")}
              aria-pressed={gun === iso}
              aria-label={uzunTarih(iso) + (blok ? ", kapalı saat var" : "")}
              onClick={() => {
                setGun(iso);
                setHata("");
              }}
            >
              <small>{i === 0 ? "Bugün" : i === 1 ? "Yarın" : d.toLocaleDateString("tr-TR", { weekday: "short" })}</small>
              <b>{d.getDate()}</b>
              <small>{d.toLocaleDateString("tr-TR", { month: "short" })}</small>
            </button>
          );
        })}
      </div>

      {kaynakNolari.length > 1 && (
        <div className="pnl-filtreler" role="group" aria-label={personel.length ? "Kim için?" : `Hangi ${tanim.kaynakAdi}?`}>
          <span className="pnl-soluk pnl-kucuk pnl-t-etiket">{personel.length ? "Kim için:" : `Hangi ${tanim.kaynakAdi}:`}</span>
          <button type="button" className="pnl-cip" aria-pressed={kaynak === null} onClick={() => setKaynak(null)}>
            Hepsi
          </button>
          {kaynakNolari.map((k) => (
            <button key={k} type="button" className="pnl-cip" aria-pressed={kaynak === k} onClick={() => setKaynak(k)}>
              {kaynakAd(k)}
            </button>
          ))}
        </div>
      )}

      <h3 className="pnl-gun-bas">
        {kisaTarih(gun)}
        {aralik && (
          <span className="pnl-soluk">
            {" "}
            · {saatYazi(aralik[0])}–{saatYazi(aralik[1])}
          </span>
        )}
      </h3>

      {tatil && <p className="pnl-uyari">Bu gün Randevu ayarlarında tatil olarak işaretli; sitede randevu alınmaz.</p>}
      {!aralik ? (
        <p className="pnl-bos">Bu gün çalışma saatlerine göre kapalı. Açmak için Çalışma saatleri sekmesine bakın.</p>
      ) : (
        <ul className="pnl-t-slotlar" aria-busy={mesgul}>
          {slotlar.map((s) => {
            const etiket =
              s.durum === "bos"
                ? kaynak === null && kaynakNolari.length > 1 && s.bosSayi < kaynakNolari.length
                  ? `${s.bosSayi}/${kaynakNolari.length} boş`
                  : "Boş"
                : s.durum === "kapali"
                  ? "Kapalı"
                  : s.durum === "randevu"
                    ? s.ad || "Randevu"
                    : "Dolu";
            return (
              <li key={s.bas}>
                <button
                  type="button"
                  className={"pnl-t-slot pnl-t-" + s.durum}
                  disabled={mesgul}
                  aria-disabled={s.durum === "randevu" || s.durum === "dolu" || undefined}
                  aria-label={`${saatYazi(s.bas)} ${etiket}${s.durum === "bos" ? ", dokunun: dolu yap" : s.durum === "kapali" ? ", dokunun: aç" : ""}`}
                  onClick={() => slotaDokun(s)}
                >
                  <b>{saatYazi(s.bas)}</b>
                  <span>{etiket}</span>
                  {s.not && s.durum === "kapali" && <small>{s.not}</small>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {hata && (
        <p className="pnl-hata" role="alert">
          {hata}
        </p>
      )}

      {kapatilanGun === gun && (
        <Etkilenenler
          liste={gunlerdekiRandevular(liste, [gun], bugunIso).map((r) => ({ r }))}
          icerik={icerik}
          tanim={tanim}
          baslik="Kapattığınız günde randevusu olan müşteriler:"
          aciklama="Randevuları iptal edilmedi. Müşteriye haber verip Randevular sekmesinden iptal edin ya da başka saate alın."
        />
      )}

      {aralik && (
        <div className="pnl-t-hizli">
          <button type="button" className="pnl-btn" disabled={mesgul} onClick={gunuKapat}>
            Bütün günü kapat
          </button>
          {blokVar && (
            <button type="button" className="pnl-btn" disabled={mesgul} onClick={gunuAc}>
              Kapalı saatlerin hepsini aç
            </button>
          )}
        </div>
      )}

      {aralik && (
        <AralikFormu
          key={gun}
          aralik={aralik}
          adim={adim}
          mesgul={mesgul}
          kaynakAdi={tanim.kaynakAdi}
          gonder={(g, telefonRandevusu) =>
            calistir(async () => {
              const girdi: SaatKapatGirdi = { tarih: gun, kaynakNo: kaynak, ...g };
              const r = await kapat(girdi);
              const geri: AcGirdi = { tarih: gun, bas: g.bas, bit: g.bit, kaynakNo: kaynak };
              if (telefonRandevusu) goster(`${g.bas} telefon randevusu eklendi (${g.ad}). Randevular listesinde görünür.`);
              else goster(kapatSonuc(r, `${g.bas}–${g.bit} arası`), () => ac(geri));
            })
          }
        />
      )}

      {bildirim && (
        <div className="pnl-t-bildirim" role="status">
          <span>{bildirim.metin}</span>
          {bildirim.geri && (
            <button
              type="button"
              className="pnl-btn"
              disabled={mesgul}
              onClick={() => {
                const geri = bildirim.geri!;
                setBildirim(null);
                calistir(async () => {
                  await geri();
                });
              }}
            >
              Geri al
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function AralikFormu({
  aralik,
  adim,
  mesgul,
  kaynakAdi,
  gonder,
}: {
  aralik: [number, number];
  adim: number;
  mesgul: boolean;
  kaynakAdi: string;
  gonder: (g: Omit<SaatKapatGirdi, "tarih" | "kaynakNo">, telefonRandevusu: boolean) => void;
}) {
  const noktalar = useMemo(() => {
    const l: number[] = [];
    for (let t = aralik[0]; t < aralik[1]; t += adim) l.push(t);
    l.push(aralik[1]);
    return l;
  }, [aralik, adim]);
  const [bas, setBas] = useState(noktalar[0]);
  const [bit, setBit] = useState(noktalar[Math.min(2, noktalar.length - 1)]);
  const [tel, setTel] = useState(false);
  const [ad, setAd] = useState("");
  const [telefon, setTelefon] = useState("");
  const [not, setNot] = useState("");
  const [hata, setHata] = useState("");

  const yolla = (e: FormEvent) => {
    e.preventDefault();
    setHata("");
    if (bit <= bas) return setHata("Bitiş saati başlangıçtan sonra olmalı.");
    if (tel && ad.trim().length < 2) return setHata("Müşterinin adını yazın.");
    if (tel && telefon.trim() && !telefonGecerli(telefon)) return setHata("Telefonu 05xx xxx xx xx biçiminde yazın ya da boş bırakın.");
    if (tel && bit - bas > 720) return setHata("Telefon randevusu en fazla 12 saat olabilir.");
    gonder(
      {
        bas: saatYazi(bas),
        bit: saatYazi(bit),
        not: not.trim() || undefined,
        ad: tel ? ad.trim() : undefined,
        telefon: tel && telefon.trim() ? telefonDuzenle(telefon) : undefined,
      },
      tel,
    );
    if (tel) {
      setAd("");
      setTelefon("");
    }
    setNot("");
  };

  return (
    <form className="pnl-grup pnl-form pnl-t-form" onSubmit={yolla}>
      <h3>{tel ? "Telefon randevusu ekle" : "Saat aralığı kapat"}</h3>
      <div className="pnl-t-secim" role="group" aria-label="Ne yapılacak">
        <button type="button" className="pnl-cip" aria-pressed={!tel} onClick={() => setTel(false)}>
          Sadece kapat
        </button>
        <button type="button" className="pnl-cip" aria-pressed={tel} onClick={() => setTel(true)}>
          Telefon randevusu
        </button>
      </div>
      <div className="pnl-t-ikili">
        <label>
          Başlangıç
          <select value={bas} onChange={(e) => setBas(Number(e.target.value))}>
            {noktalar.slice(0, -1).map((t) => (
              <option key={t} value={t}>
                {saatYazi(t)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Bitiş
          <select value={bit} onChange={(e) => setBit(Number(e.target.value))}>
            {noktalar.slice(1).map((t) => (
              <option key={t} value={t} disabled={t <= bas}>
                {saatYazi(t)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {tel && (
        <div className="pnl-t-ikili">
          <label>
            Müşteri adı
            <input type="text" value={ad} maxLength={100} autoComplete="off" onChange={(e) => setAd(e.target.value)} />
          </label>
          <label>
            <span>
              Telefon <small className="pnl-soluk">(isteğe bağlı)</small>
            </span>
            <input type="tel" inputMode="tel" value={telefon} maxLength={20} onChange={(e) => setTelefon(e.target.value)} />
          </label>
        </div>
      )}
      <label>
        <span>
          Not <small className="pnl-soluk">(isteğe bağlı{tel ? "" : ", ör. \"öğle arası\", \"izin\""})</small>
        </span>
        <input type="text" value={not} maxLength={200} onChange={(e) => setNot(e.target.value)} />
      </label>
      {hata && (
        <p className="pnl-hata" role="alert">
          {hata}
        </p>
      )}
      <button type="submit" className="pnl-btn pnl-btn-ana pnl-genis" disabled={mesgul}>
        {tel ? "Telefon randevusunu kaydet" : `${saatYazi(bas)}–${saatYazi(bit)} arasını kapat`}
      </button>
      <p className="pnl-soluk pnl-kucuk">
        {tel
          ? `Boş bir ${kaynakAdi} otomatik seçilir (yukarıdan belirli bir ${kaynakAdi} seçebilirsiniz). Kayıt onaylı olarak eklenir.`
          : "Aradaki mevcut randevulara dokunulmaz; sadece boş saatler kapanır."}
      </p>
    </form>
  );
}
