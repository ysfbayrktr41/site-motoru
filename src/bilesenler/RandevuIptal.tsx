"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { RandevuTanim } from "../kategoriler";
import { rakam, uzunTarih } from "../lib/bicim";
import { hataMesaji, hataTuru } from "../lib/donustur";
import { veri, type RandevuSorgu } from "../lib/veri";
import { Ikon } from "./Ikon";
import { kodYazi } from "./RandevuFormu";
import { WaLink } from "./ortak";

/* =====================================================================
   /randevu/#iptal — müşteri randevu kodu + telefonunun son 4 hanesiyle
   randevusunu görür ve iptal eder. Sunucu ad / telefon döndürmez.
   ===================================================================== */

const DURUM: Record<RandevuSorgu["durum"], string> = {
  bekliyor: "Onay bekliyor",
  onaylandi: "Onaylandı",
  iptal: "İptal edildi",
};

export default function RandevuIptal({ tanim, butonSinifi }: { tanim: RandevuTanim; butonSinifi: string }) {
  const [acik, setAcik] = useState(false);
  const [kod, setKod] = useState("");
  const [tel4, setTel4] = useState("");
  const [kayit, setKayit] = useState<RandevuSorgu | null>(null);
  const [iptalEdildi, setIptalEdildi] = useState(false);
  const [bekle, setBekle] = useState(false);
  const [hata, setHata] = useState("");
  const [sistemHatasi, setSistemHatasi] = useState(false);
  const kutu = useRef<HTMLElement>(null);

  // WhatsApp mesajındaki bağlantıdan gelindiyse (?kod=...) kodu doldur ve bölümü aç
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get("kod");
    if (k) {
      setKod(kodYazi(k.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8)));
      setAcik(true);
      window.setTimeout(() => kutu.current?.scrollIntoView({ block: "start" }), 50);
    }
  }, []);

  const calistir = async (is: () => Promise<void>) => {
    if (bekle) return;
    setHata("");
    setSistemHatasi(false);
    setBekle(true);
    try {
      await is();
    } catch (e) {
      const t = hataTuru(e);
      setSistemHatasi(t !== "kullanici");
      setHata(t === "kullanici" ? hataMesaji(e) : "Şu an sorgulanamıyor. İptal için lütfen WhatsApp'tan ya da telefonla yazın.");
    } finally {
      setBekle(false);
    }
  };

  const sorgula = (e: FormEvent) => {
    e.preventDefault();
    if (kod.replace(/[^A-Za-z0-9]/g, "").length !== 8) return setHata("Kod 8 karakterdir (ör. ABCD-2345).");
    if (rakam(tel4).length !== 4) return setHata("Telefon numaranızın son 4 hanesini yazın.");
    calistir(async () => setKayit(await veri.randevuSorgula(kod, rakam(tel4))));
  };

  const iptalEt = () => {
    if (!kayit) return;
    if (!confirm(`${uzunTarih(kayit.tarih)} saat ${kayit.saat} ${tanim.kayitAdi} iptal edilsin mi? Saat başka bir müşteriye açılır.`)) return;
    calistir(async () => {
      await veri.randevuIptal(kod, rakam(tel4));
      setKayit({ ...kayit, durum: "iptal", musteriIptal: true });
      setIptalEdildi(true);
    });
  };

  return (
    <section className="rz-kart rz-iptal" id="iptal" ref={kutu} aria-labelledby="rz-iptal-bas">
      <h2 id="rz-iptal-bas" className="rz-iptal-bas">
        <button type="button" className="rz-baglanti" aria-expanded={acik} onClick={() => setAcik((a) => !a)}>
          {tanim.kayitAdi === "rezervasyon" ? "Rezervasyonunuzu" : "Randevunuzu"} görmek ya da iptal etmek mi istiyorsunuz?
        </button>
      </h2>
      {acik && (
        <div className="rz">
          {!kayit ? (
            <form className="rz" onSubmit={sorgula} noValidate aria-busy={bekle || undefined}>
              <p className="rz-bilgi">
                Kodu talep gönderdiğinizde gördünüz; WhatsApp mesajınızda da yazar.
              </p>
              <div className="rz-ikili">
                <label className="rz-etiket-blok">
                  Kod
                  <input
                    type="text"
                    inputMode="text"
                    autoCapitalize="characters"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={9}
                    placeholder="ABCD-2345"
                    value={kod}
                    onChange={(e) => setKod(e.target.value.toUpperCase())}
                  />
                </label>
                <label className="rz-etiket-blok">
                  Telefonunuzun son 4 hanesi
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    placeholder="1234"
                    value={tel4}
                    onChange={(e) => setTel4(rakam(e.target.value).slice(0, 4))}
                  />
                </label>
              </div>
              {hata && (
                <p className="rz-hata" role="alert">
                  {hata}
                </p>
              )}
              <button className={butonSinifi} type="submit" disabled={bekle}>
                {bekle ? "Bakılıyor…" : "Göster"}
              </button>
            </form>
          ) : (
            <div className="rz" role="status" aria-live="polite">
              <p className="rz-ozet">
                <b>{uzunTarih(kayit.tarih)}</b>, saat <b>{kayit.saat}</b>
                {kayit.hizmetAd ? <> · {kayit.hizmetAd}</> : null}
              </p>
              <p>
                Durum: <b>{iptalEdildi ? "İptal edildi — saat başka müşteriye açıldı." : DURUM[kayit.durum]}</b>
              </p>
              {hata && (
                <p className="rz-hata" role="alert">
                  {hata}
                </p>
              )}
              {kayit.durum !== "iptal" && !kayit.gecmis && (
                <button type="button" className={butonSinifi} disabled={bekle} onClick={iptalEt}>
                  {bekle ? "İptal ediliyor…" : `${tanim.kayitAdi === "rezervasyon" ? "Rezervasyonu" : "Randevuyu"} iptal et`}
                </button>
              )}
              {kayit.gecmis && kayit.durum !== "iptal" && <p className="rz-bilgi">Bu {tanim.kayitAdi} saati geçmiş.</p>}
              <button
                type="button"
                className="rz-baglanti"
                onClick={() => {
                  setKayit(null);
                  setIptalEdildi(false);
                  setHata("");
                }}
              >
                Başka bir kod gir
              </button>
            </div>
          )}
          {(sistemHatasi || iptalEdildi) && (
            <WaLink
              className={butonSinifi}
              mesaj={
                iptalEdildi && kayit
                  ? `Merhaba, ${uzunTarih(kayit.tarih)} saat ${kayit.saat} ${tanim.kayitAdi} talebimi siteden iptal ettim. Kod: ${kodYazi(kod.replace(/[^A-Z0-9]/g, ""))}.`
                  : `Merhaba, ${tanim.kayitAdi} kaydımı iptal etmek istiyorum. Kod: ${kod}.`
              }
            >
              <Ikon ad="whatsapp" />
              {iptalEdildi ? "İşletmeye WhatsApp'tan haber ver" : "WhatsApp'tan yaz"}
            </WaLink>
          )}
        </div>
      )}
    </section>
  );
}
